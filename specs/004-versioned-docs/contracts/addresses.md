# Contract: addresses of the documentation

`<page>` is the path of a page, for example `sdk/web`; empty for the start page.
German addresses have `/de` in front.

| Address | Shows |
| ------- | ----- |
| `/docs/<page>` | the current version |
| `/docs/<version>/<page>` | that version, also after later releases |
| `/docs/<unknown>` | the "not found" page, status 404 |

## Links

- From `/docs/<page>`, documentation links lead to `/docs/…`.
- From `/docs/<version>/<page>`, they lead to `/docs/<version>/…`.
- The language choice keeps the version.
- The switcher leads to the same page of the chosen version, or to its start page when the page does not exist there. For the current version it leads to the address without a version.
- The switcher does not keep the section (`#…`), because sections differ between versions.

## Page head

| Page | Robots | Canonical |
| ---- | ------ | --------- |
| `/docs/<page>` | none | itself |
| `/docs/<current>/<page>` | none | `/docs/<page>` |
| other versions | `noindex` | none |

## Reserved

No page of a version may have the name of a version as its first path segment.
