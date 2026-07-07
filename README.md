# outbreak-info-api

## Usage

```js
import { OutbreakInfoAPI } from "outbreak-info-api";

const api = new OutbreakInfoAPI("https://api.outbreak.info");

// GET /v0/mutations:countByCollectionDateAndLineage
const rows = await api.mutations.countByCollectionDateAndLineage({
...
});

console.log(rows); // array of result rows
```

