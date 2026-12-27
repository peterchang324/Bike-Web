"""Build public/catalog.json and store each original product photo locally.

Run python3 scripts/import_catalog.py for the live store, or pass a Shopify
CSV, Shopify products.json or WooCommerce Store API JSON file as the argument.
Shopify exports must be priced in USD. WooCommerce exports must include
complete Store API responses for all variations.
Use --images DIR for an offline folder of the corresponding image files.
Requires Python 3.10+ and Pillow. The storefront itself uses only static files.
"""

import argparse
import csv
import hashlib
import html
import json
import tempfile
from concurrent.futures import ThreadPoolExecutor
from decimal import Decimal
from html.parser import HTMLParser
from io import BytesIO
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import unquote, urlencode, urljoin, urlsplit
from urllib.request import Request, urlopen

from PIL import Image


STORE = "https://konigebikeparts.com"
STORE_HOSTS = {"konigebikeparts.com", "www.konigebikeparts.com"}
PUBLIC = Path(__file__).resolve().parents[1] / "public"
SHOPIFY = "/products.json"
WOO = "/wp-json/wc/store/v1/products"


class Description(HTMLParser):
    def __init__(self, markup):
        super().__init__()
        self.pieces = []
        self.images = []
        self.feed(markup or "")
        self.close()
        self.text = "\n".join(
            " ".join(line.split()) for line in "".join(self.pieces).splitlines() if line.strip()
        )

    def handle_starttag(self, tag, attrs):
        if tag == "img" and dict(attrs).get("src"):
            self.images.append(dict(attrs)["src"])
        if tag in ("p", "div", "br", "li", "tr", "h1", "h2", "h3", "h4", "h5", "h6"):
            self.pieces.append("\n")

    def handle_data(self, data):
        self.pieces.append(data)


def fetch(url):
    parts = urlsplit(url)
    if parts.scheme != "https" or parts.hostname not in STORE_HOSTS | {"cdn.shopify.com"}:
        raise ValueError(f"Unexpected source host or protocol for {parts.hostname}")
    try:
        with urlopen(Request(url, headers={"User-Agent": "Konig-Catalog/1.0"}), timeout=40) as response:
            if response.status != 200:
                raise ValueError(f"Expected a complete response, received HTTP {response.status}")
            return response.read()
    except HTTPError:
        raise
    except OSError as error:
        raise OSError(f"Could not fetch {parts.hostname}{parts.path}: {error}") from error


def pages(endpoint, **filters):
    seen = set()
    page = 1
    limit = {"limit": 250} if endpoint == SHOPIFY else {"per_page": 100}
    while True:
        query = urlencode({**filters, **limit, "page": page})
        try:
            body = fetch(f"{STORE}{endpoint}?{query}")
        except HTTPError as error:
            if endpoint == SHOPIFY and page == 1 and error.code == 404:
                return
            raise
        if endpoint == SHOPIFY and page == 1 and body.lstrip().startswith(b"<"):
            return
        payload = json.loads(body)
        rows = payload["products"] if endpoint == SHOPIFY else payload
        if not isinstance(rows, list):
            raise ValueError(f"Unexpected response at {endpoint}")
        if not rows:
            return
        for row in rows:
            if row["id"] in seen:
                raise ValueError(f"Duplicate product {row['id']} on page {page}")
            seen.add(row["id"])
            yield row
        if endpoint == WOO and len(rows) < limit["per_page"]:
            return
        page += 1


def live_catalog():
    products = list(pages(SHOPIFY))
    if products:
        cart = json.loads(fetch(f"{STORE}/cart.js"))
        if cart["currency"] != "USD":
            raise ValueError("Shopify storefront currency must be USD")
        return products
    products = list(pages(WOO))
    for product in products:
        if product.get("variations"):
            variants = list(pages(WOO, type="variation", parent=product["id"]))
            expected = {variant["id"] for variant in product["variations"]}
            if {variant["id"] for variant in variants} != expected:
                raise ValueError(f"Incomplete variations for {product['name']}")
            product["variations"] = variants
    return products


def shopify_csv(source):
    items = {}
    excluded = set()
    for row in csv.DictReader(source):
        handle = row["Handle"].strip()
        if not handle:
            continue
        status = row.get("Status", "").strip().lower()
        published = row.get("Published", "").strip().lower()
        if status not in ("", "active") or published in ("false", "no", "0"):
            excluded.add(handle)
        if handle in excluded:
            continue
        item = items.setdefault(handle, {
            "id": handle, "handle": handle, "title": row["Title"], "body_html": row["Body (HTML)"],
            "product_type": row.get("Type"), "images": [], "variants": [],
        })
        if row.get("Image Src"):
            item["images"].append({"src": row["Image Src"]})
        if not row.get("Variant Price") and (row.get("Variant SKU") or row.get("Option1 Value")):
            raise ValueError(f"Missing price for a variant of {handle}")
        if row.get("Variant Price"):
            inventory = row.get("Variant Inventory Qty")
            sold_out = (row.get("Variant Inventory Tracker") and inventory and int(inventory) <= 0
                        and row.get("Variant Inventory Policy") == "deny")
            options = [row.get(f"Option{index} Value") for index in (1, 2, 3)]
            item["variants"].append({
                "id": f"{handle}-{len(item['variants']) + 1}",
                "title": " / ".join(filter(None, options)) or "Default Title",
                "sku": row.get("Variant SKU"), "price": row["Variant Price"],
                "compare_at_price": row.get("Variant Compare At Price"), "available": not sold_out,
                "featured_image": {"src": row.get("Variant Image")},
            })
    return [item for handle, item in items.items() if handle not in excluded]


def read_catalog(path):
    if not path:
        return live_catalog()
    with path.open(encoding="utf-8-sig", newline="") as source:
        if path.suffix.lower() == ".csv":
            return shopify_csv(source)
        data = json.load(source)
        rows = data["products"] if isinstance(data, dict) else data
        return [
            row for row in rows
            if row.get("status", "active") in ("active", "publish")
            and row.get("published_at", True)
            and row.get("published", True)
            and row.get("catalog_visibility") != "hidden"
        ]


def usd(amount, minor_units=0):
    value = Decimal(str(amount)).scaleb(-int(minor_units))
    if not value.is_finite() or value < 0 or value != value.quantize(Decimal("0.01")):
        raise ValueError(f"Invalid USD amount {amount}")
    return float(value)


def shopify_variant(item, variant):
    photo = (variant.get("featured_image") or {}).get("src")
    image_id = variant.get("image_id")
    if not photo and image_id:
        photo = next((img["src"] for img in item["images"] if img.get("id") == image_id), None)
        if not photo:
            raise ValueError(f"Missing image {image_id} for {item['title']} variant {variant['id']}")
    if not photo:
        photo = next((img["src"] for img in item["images"] if variant["id"] in img.get("variant_ids", [])), None)
    price = usd(variant["price"])
    compare = usd(variant["compare_at_price"]) if variant.get("compare_at_price") else None
    return {
        "id": str(variant["id"]), "title": variant["title"], "sku": variant.get("sku") or "",
        "available": variant["available"], "image": photo, "price": price,
        "compareAt": compare if compare and compare > price else None,
    }


def woo_variant(variant):
    if "prices" not in variant:
        raise ValueError(f"Missing Store API price data for variation {variant['id']}")
    prices = variant["prices"]
    if prices["currency_code"] != "USD":
        raise ValueError(f"Expected USD for {variant['name']}")
    price = usd(prices["price"], prices["currency_minor_unit"])
    regular = usd(prices["regular_price"], prices["currency_minor_unit"])
    return {
        "id": str(variant["id"]), "title": Description(variant.get("variation")).text or "Default Title",
        "sku": variant.get("sku") or "",
        "available": variant["is_in_stock"] and variant.get("is_purchasable", True),
        "image": variant["images"][0]["src"] if variant.get("images") else None,
        "price": price, "compareAt": regular if regular > price else None,
    }


def normalize(item):
    photos = [image["src"] for image in item["images"]]
    if "handle" in item:
        name = item["title"]
        handle = item["handle"]
        description = Description(item.get("body_html"))
        category = item.get("product_type") or "Parts"
        variants = [shopify_variant(item, variant) for variant in item["variants"]]
        url = f"{STORE}/products/{handle}"
    else:
        name = html.unescape(item["name"])
        handle = item["slug"]
        sections = dict.fromkeys(filter(None, (item.get("short_description"), item.get("description"))))
        description = Description("<br>".join(sections))
        category = html.unescape(item["categories"][0]["name"]) if item["categories"] else "Parts"
        if item.get("type") == "variable" and not item.get("variations"):
            raise ValueError(f"Missing variation details for {name}")
        choices = item.get("variations") or [item]
        variants = [woo_variant(choice) for choice in choices]
        photos.extend(image["src"] for choice in choices for image in choice["images"])
        url = item["permalink"]
        parts = urlsplit(url)
        if parts.scheme != "https" or parts.hostname not in STORE_HOSTS:
            raise ValueError(f"Unexpected product URL for {name}")
    photos.extend(variant["image"] for variant in variants if variant["image"])
    photos.extend(description.images)
    if not name or not handle or not photos or not variants:
        raise ValueError(f"Missing name, handle, photo or variants for {item['id']}")
    if len({variant["id"] for variant in variants}) != len(variants):
        raise ValueError(f"Duplicate variant ID for {name}")
    if any(not isinstance(variant["available"], bool) for variant in variants):
        raise ValueError(f"Invalid availability for {name}")
    return {
        "id": str(item["id"]), "handle": handle, "name": name, "description": description.text,
        "category": category, "images": list(dict.fromkeys(photos)), "variants": variants, "url": url,
    }


def local_name(src):
    return Path(unquote(urlsplit(src).path)).name


def store_image(src, stage, folder):
    data = (folder / local_name(src)).read_bytes() if folder else fetch(urljoin(STORE, src))
    with Image.open(BytesIO(data)) as photo:
        ext = {"JPEG": "jpg", "PNG": "png", "WEBP": "webp", "AVIF": "avif", "GIF": "gif"}[photo.format]
        photo.verify()
    with Image.open(BytesIO(data)) as photo:
        photo.load()
    filename = f"{hashlib.sha256(data).hexdigest()[:24]}.{ext}"
    (stage / filename).write_bytes(data)
    return f"/products/{filename}"


def publish(products, folder):
    if not products:
        raise ValueError("Source catalog is empty")
    for key in ("id", "handle"):
        if len({product[key] for product in products}) != len(products):
            raise ValueError(f"Duplicate product {key}")
    sources = {src for product in products for src in product["images"]}
    if folder and len({local_name(src) for src in sources}) != len(sources):
        raise ValueError("Duplicate image filenames cannot be matched reliably in offline mode")
    PUBLIC.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=PUBLIC.parent) as temp:
        stage = Path(temp)
        with ThreadPoolExecutor(max_workers=5) as pool:
            jobs = {src: pool.submit(store_image, src, stage, folder) for src in sources}
            files = {src: job.result() for src, job in jobs.items()}
        for product in products:
            product["images"] = list(dict.fromkeys(files[src] for src in product["images"]))
            for variant in product["variants"]:
                if variant["image"]:
                    variant["image"] = files[variant["image"]]
        destination = PUBLIC / "products"
        destination.mkdir(exist_ok=True)
        for image in stage.iterdir():
            image.replace(destination / image.name)
        output = stage / "catalog.json"
        output.write_text(json.dumps(products, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        output.replace(PUBLIC / "catalog.json")
    count = sum(len(product["variants"]) for product in products)
    print(f"Imported {len(products)} products, {count} variants and {len(set(files.values()))} unique images.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("export", nargs="?", type=Path)
    parser.add_argument("--images", type=Path)
    args = parser.parse_args()
    publish([normalize(item) for item in read_catalog(args.export)], args.images)
