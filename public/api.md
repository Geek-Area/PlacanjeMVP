# Placanje.rs — payment link API

Placanje.rs shows Serbian payment slips (uplatnica, nalog za prenos) with an NBS IPS QR code that
any Serbian mobile banking app can scan. A link carries all the slip data itself: there is no
server-side API, no account, no API key and no request to make. You build a URL and send it
(email, SMS, chat, invoice PDF) or embed it on a web page.

This file is the plain-text version of https://placanje.rs/api, written for developers and AI
agents. It is the complete reference: you can implement an integration from this file alone.

## Pick a format

| Need | Use |
| --- | --- |
| Build links by hand, in Excel/Google Sheets, Zapier/Make, a mail or SMS template — no code | Direct link (readable parameters) |
| Build links in code; shortest links; several slips in one link | v2 link |
| Show the slip inside your own web page | Embed (`/e`) with either format |
| Links that already exist | v1 (legacy, still accepted; do not create new ones) |

All formats render the same page: the slip, its QR code and a download button.

## Direct link (readable parameters)

```
https://placanje.rs/s#primalac=Moja+Firma+d.o.o.&racun=160000000012345678&iznos=1234.56&svrha=Racun+2026-001
```

- Put the parameters after `#` (recommended) or after `?`. Everything after `#` stays in the
  browser and never reaches the server. With `?`, the server receives the data and may log it;
  the page moves it behind `#` before analytics runs, so analytics does not see it.
- Encode values as in any URL query (`application/x-www-form-urlencoded`, UTF-8): a space is `+` or
  `%20`; encode `&`, `#`, `+`, `%` and non-ASCII letters (Cyrillic, č, ć, š, ž, đ) with
  percent-encoding — `encodeURIComponent` in JavaScript, `ENCODEURL` in Excel and Google Sheets,
  `urllib.parse.urlencode` in Python.
- Parameter names are listed in the field table below (column "Parameter"). Names are
  case-insensitive; if a name repeats, the first one wins; unknown parameters (e.g. `utm_source`)
  are ignored; an empty value means "not set".
- `tip=prenos` makes a nalog za prenos (transfer order); the default is `tip=uplata`.
- Account numbers may be written in the short form with dashes (`160-12345-78`); they are padded
  to 18 digits (`160000000001234578`).
- One direct link carries one slip. Use a v2 link for several slips.
- When `/s` opens a direct link, it replaces the address with the equivalent v2 link, so what the
  payer shares onwards is always a v2 link.
- A link with no known parameter, or with `tip` other than `uplata`/`prenos`, shows "invalid link".

Spreadsheet formula (name in A, account in B, amount in C, purpose in D):

```
="https://placanje.rs/s#primalac=" & ENCODEURL(A2) & "&racun=" & B2 & "&iznos=" & C2 & "&svrha=" & ENCODEURL(D2)
```

JavaScript:

```js
const link = "https://placanje.rs/s#" + new URLSearchParams({
  primalac: "Moja Firma d.o.o.",
  racun: "160000000012345678",
  iznos: "1234.56",
  svrha: "Račun 2026-001",
}).toString();
```

## Fields

The row number is the field's position in the v2 value array. Parameter = direct-link name;
v1 key = legacy format key. Required = needed for a QR code.

| # | Field | Parameter | v1 key | Required | Meaning |
| --- | --- | --- | --- | --- | --- |
| 1 | `receiverName` | `primalac` | `rn` | yes | Receiver (payee) name |
| 2 | `receiverAccount` | `racun` | `rac` | yes | Receiver account, 18 digits, dashes allowed (`160-0000000123456-78`) |
| 3 | `amount` | `iznos` | `am` | yes | Amount, greater than 0: `1234.56` or `1.234,56` |
| 4 | `purpose` | `svrha` | `pu` | no | Payment purpose (svrha plaćanja) |
| 5 | `model` | `model` | `mo` | no | Reference model, e.g. `97` |
| 6 | `reference` | `poziv` | `re` | no | Reference number (poziv na broj, odobrenje) |
| 7 | `paymentCode` | `sifra` | `sf` | no | Payment code, three digits; default `189`. List: https://placanje.rs/sifre-placanja |
| 8 | `receiverAddress` | `adresa` | `ra` | no | Receiver street address |
| 9 | `receiverCity` | `mesto` | `rc` | no | Receiver city |
| 10 | `payerName` | `platilac` | `pn` | no | Payer name |
| 11 | `payerAddress` | `adresa_platioca` | `pa` | no | Payer street address |
| 12 | `payerCity` | `mesto_platioca` | `pc` | no | Payer city |
| 13 | `payerAccount` | `racun_platioca` | `pac` | no | Payer account (nalog za prenos) |
| 14 | `debitModel` | `model_zaduzenja` | `dm` | no | Debit reference model (nalog za prenos) |
| 15 | `debitReference` | `poziv_zaduzenja` | `dr` | no | Debit reference number (nalog za prenos) |
| 16 | `currency` | `valuta` | `cur` | no | Currency; default `RSD` |

The order and the names are a public format: they never change, new fields are only appended.

Rules the QR code applies (the slip still shows when they fail, but without a QR code):

- the receiver account has exactly 18 digits once dashes and spaces are removed (in a v2 or v1
  link the account must already be 18 digits; only the direct link pads the short form);
- the amount parses and is greater than zero;
- with model `97`, the reference must pass the MOD 97 check digits;
- payer fields are printed on the slip but never written to the QR code;
- Cyrillic is transliterated to Latin; the receiver block is cut to 70 characters and the purpose
  to 35.

## v2 link

```
https://placanje.rs/s#2.<code>
```

1. Build a JSON array: first the form type (`"u"` = uplata, `"p"` = nalog za prenos), then the
   field values in the order of the table above. Drop empty fields at the end; write empty fields
   in the middle as `""`. `189` and `RSD` may be left empty (they are the defaults).
2. Compress the UTF-8 bytes with raw DEFLATE (preferred) or GZIP.
3. Encode as Base64URL (`+` → `-`, `/` → `_`, trailing `=` may be dropped).
4. Append it to `https://placanje.rs/s#2.`.

Several slips in one link: an array of such arrays, `[["u", ...], ["p", ...]]`. They are shown as
numbered pages, each with its own QR code.

JavaScript (browser, Node.js 18+; no libraries):

```js
async function buildPaymentLink(slips) {
  const stream = new Blob([JSON.stringify(slips)]).stream()
    .pipeThrough(new CompressionStream("deflate-raw"));
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
  let binary = "";
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  const code = btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return "https://placanje.rs/s#2." + code;
}

const link = await buildPaymentLink(
  ["u", "Moja Firma d.o.o.", "160000000012345678", "1234.56", "Racun 2026-001", "97", "182026001"]
);
```

Python:

```python
import base64, json, zlib

def build_payment_link(slips):
    raw = json.dumps(slips, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    c = zlib.compressobj(9, zlib.DEFLATED, -15)  # -15 = raw DEFLATE
    code = base64.urlsafe_b64encode(c.compress(raw) + c.flush()).rstrip(b"=").decode()
    return "https://placanje.rs/s#2." + code

link = build_payment_link(["u", "Moja Firma d.o.o.", "160000000012345678", "1234.56", "Racun 2026-001"])
```

Google Apps Script (uses GZIP, which is also accepted):
https://github.com/Geek-Area/PlacanjeMVP/blob/main/docs/apps-script-example.gs

## Embed on a web page (`/e`)

Replace `/s` with `/e` and put the link in an iframe. It shows only the slip with its QR code
(tabs for several slips); on a narrow screen only the QR code, receiver, amount and purpose.
Both the v2 format and the direct-link parameters work:

```html
<iframe src="https://placanje.rs/e#primalac=Moja+Firma+d.o.o.&racun=160000000012345678&iznos=1234.56&svrha=Racun+2026-001"
        style="width:100%;max-width:720px;height:420px;border:0"
        title="Uplatnica — Plaćanje.rs" loading="lazy"></iframe>
<!-- Optional: sizes the iframe to the slip -->
<script src="https://placanje.rs/embed.js" async></script>
```

- With parameters, `/e` keeps the address as it is (it does not switch to v2).
- Prefer `#` here too: an iframe `src` with `?` sends the data to the server.
- The iframe reads nothing from your page. The only message it sends to the parent is its height
  (`{ type: "placanje-embed:height", height: <number> }`), which `embed.js` uses.

## v1 link (legacy)

Base64URL of uncompressed JSON with the v1 keys from the table:
`https://placanje.rs/s#<base64url({"rn":"…","rac":"…","am":"…"})>`. A transfer order adds
`"t":"prenos"`; several slips are `{"L":[{…},{…}]}`. Still accepted, but longer than v2.

## Test your implementation

Shared test vectors (inputs and expected results) for every format:

- v2 links: https://github.com/Geek-Area/PlacanjeMVP/blob/main/test-vectors/v2-links.json
- direct links: https://github.com/Geek-Area/PlacanjeMVP/blob/main/test-vectors/param-links.json
- NBS IPS QR string: https://github.com/Geek-Area/PlacanjeMVP/blob/main/test-vectors/ips-qr.json
- description: https://github.com/Geek-Area/PlacanjeMVP/blob/main/test-vectors/README.md

Or open the link: a valid slip shows a QR code; an invalid link shows "Nevažeći link".
