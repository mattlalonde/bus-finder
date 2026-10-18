# London Bus Route Finder

Search for London bus routes around a postcode or a map point. The map draws each route that passes through the search radius, and a legend can hide a line, focus one, or show the whole route.

A postcode is geocoded with [postcodes.io](https://postcodes.io/). Stops and route geometry come from the [TfL Unified API](https://api.tfl.gov.uk/). The map is Google Maps with the routes drawn on top.

## Search parameters

The map page keeps the search in the query string:

| Parameter | Values | Meaning |
| --- | --- | --- |
| `searchType` | `postcode` or `latlng` | How to read `searchFor` |
| `searchFor` | a postcode, or `latitude,longitude` | The place to search around |
| `radius` | metres, from 200 to 1500 | How far from that place to include stops. Older links may use `range`, which is still read |
| `extent` | `full` | Draw each complete route. Omit it to draw only the stops inside the radius |

Example: `/map?searchType=postcode&searchFor=SW1A+1AA&radius=500`

Clicking the map asks for confirmation before it replaces the search with that point.

## Environment

Copy `.env.example` to `.env.local`.

- `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` is required for the map. Restrict the key by HTTP referrer in Google Cloud so it only works on the sites that host this app.
- `NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID` is optional. It must be a Map ID from the same Google Cloud project. When it is unset, the map uses `bus-routes-map`.
- `TFL_APP_KEY` is optional and server-only. When it is set, requests to TfL include it. Do not prefix it with `NEXT_PUBLIC_`.

## TfL attribution

The map shows “Powered by TfL Open Data”. Keep that attribution wherever route data from TfL is displayed. TfL’s conditions are at [tfl.gov.uk/info-for/open-data-users](https://tfl.gov.uk/info-for/open-data-users/).

## Development

Install dependencies with pnpm, then start the app:

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). The root path redirects to `/map`.

`pnpm test` runs the unit tests, `pnpm lint` runs ESLint, and `pnpm build` creates a production build.
