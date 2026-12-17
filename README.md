# iban-bulk-validator-00388999

[![make.fun · u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/shincanx/iban-bulk-validator-00388999/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/shincanx/iban-bulk-validator-00388999/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

Fastest bulk IBAN checksum validator in Node: one byte pass over the input,
digit-pair and letter-pair folding into a lazy mod-97 remainder, native
newline skip for lines that are already decided, and a single preallocated
output buffer. Pure Node standard library, no dependencies.

Entered in the make.fun bounty
[Fastest Bulk IBAN Checksum Validator in Node](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9).

## Run it

```sh
node main.ts
```

Reads the single file in `/input` (`<id>.in`, one candidate IBAN per line)
and writes `<CC> VALID` / `<CC> INVALID` (or `XX INVALID`) per line to
`/output/<id>.out`.
