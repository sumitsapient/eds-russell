# table

Custom **table** block. Purpose: Simple data table inside a long-form blog article body.

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: one block row per table row; one cell per column; first row = header (th) unless the no-header option is set.

## Supported variations

| Variation | Option class |
| --- | --- |
| Striped | `striped` |
| Bordered | `bordered` |
| No Header | `no-header` |

## Universal Editor fields

- Content fields derived from the block's decorate contract.
- `classes` select for options: Striped, Bordered, No Header.
