# Step 1 v2 review, and what to do next — 2026-12-11

For the AI building `ai/building-attributes`. This reviews `salem_step1_building_attributes_pr_v2.zip`, built against `544572d`.

**Verdict.**

- This is a large step forward. The generator is now reproducible from public sources and leaks no private data.
- It passed the validator you were given: **0 errors, front-edge agreement 99.9%**.
- It is **not ready to merge yet**:
  - every height is still a rule, even though public lidar is reachable;
  - the use mapping mislabels **1,375 multi-unit buildings as single-family**;
  - two of my earlier instructions were wrong, and you followed them (section 2).

**Base your next delivery on** the head of `claude/eager-bardeen-dom8s4`. It includes:

- the updated `tools/check_attributes.py`, which fails v2 with **2,126 errors** (listed in section 3);
- a new `tools/lidar_ept.py`, a working public lidar reader.

---

## 1. What is right: keep all of it

Every item below was checked independently, not taken from your summary.

| Area | Result |
|---|---|
| Reproducibility | No `--local-bundle`. Parcels, MHC and aerial come straight from the public endpoints; roads come from our cells. Honest generic User-Agent |
| Privacy | `PARCEL_OUT_FIELDS` is a strict whitelist (no `OWNER*`, `OWN_*` or `LS_*`). Parcel files hold only `parcel_id` and `ring`: 9,709 parcels, each in exactly one cell |
| Historic names | 2,079 names kept, 157 held out, 0 duplicates. There are **2,112** footprints containing a named MHC building point, so you have essentially all of them (see 2b) |
| Year precedence | MHC date wins: 3,814 MACRIS vs 5,033 assessor. All five landmark years are right (1668, 1675, 1819, 1806, 1870). Demolished MHC records are excluded. No parcel gives its assessor year to two buildings |
| Addresses | 0 malformed. Ranges, halves and REAR are kept |
| Style / form | Split into two fields, with the raw-to-value tables published in `index.json` |
| Small footprints | No footprint under 40 m² claims 2+ storeys any more. Outbuilding rule applied (1,708 buildings) |
| Front edges | 99.9% agreement. Our validator uses the same nearest-road test, so I also hand-checked the landmarks: Seven Gables faces Turner St (edge 3, 6 m away), the Custom House faces Derby St, and Corwin faces Essex St |
| Roof colour | Recomputed in-script from 2025 RGB+CIR, with inset, shadow and NDVI masks. Correlation with v1 is 0.84 and the median luminance matches. Documented as apparent colour |
| Landmark materials | Custom House and Hamilton Hall are now brick and hip-roofed |
| Sources | City of Salem credited for adjacency and nearest street. MHC layer named, MassDOT removed, every `prov` source described |

---

## 2. Two corrections to my own earlier instructions

**2a. Party walls at 1.5 m: I retract that as a stand-alone rule.**

- I told you to accept edges within 1.5 m. You did, and that produced 782 party edges on 722 buildings.
- Measured against our footprints, **745 of those 782 edges are not shared**: their midpoints sit 0.75–2 m from the neighbour. Only 36 buildings have an edge within 0.5 m along most of its length.
- Geometry alone cannot tell which gaps are real. These are roof outlines shifted to the base, so attached neighbours of different heights can be pulled apart.
- I tried two tests here, and neither could tell attached buildings from real gaps:
  - **Aerial:** roofs lean in the photo, so the strip beside a wall often shows roof either way.
  - **Lidar, run directly:** building returns also spill 0.5 m or more past most street-facing walls, so footprints and lidar are offset slightly.
- **New rule** (section 3, R3):
  - keep an edge as a party wall if it is shared within 0.5 m; or
  - keep it if lidar, after aligning the footprint, finds **no ground returns in the gap**; label that `measured:3dep_lidar`;
  - otherwise drop it.

**2b. "≥ 3,300 historic names" was my error.**

- That figure counted footprints containing any MHC point.
- Only 2,112 footprints contain a *named* MHC building point, and your 2,079 kept plus 157 held covers them.
- Your number stands.

---

## 3. Required fixes before merge

The updated validator now enforces items marked **[V]**. Run `python3 -I tools/check_attributes.py` on your output; v2 gives:

```
297 files, 11474 buildings, 2126 errors
   747 x use residential_single contradicts form condo
   745 x party edge # is not shared ...
   471 x use residential_single contradicts form two_family
    77 x use residential_single contradicts form three_family
    70 x use residential_single contradicts form apartment_low
    10 x use residential_single contradicts form multi_family
     3 x use outbuilding on a # m2 footprint
     3 x landmark Seven Gables / Derby Wharf Light has no height_m / eave_m
```

### R1. Measure heights from lidar (the main task)

Every one of the 10,387 heights is rule-based. They take only 134 distinct values; 3,122 buildings are exactly 8.8 m and 2,405 exactly 5.95 m.

**3DEP was not down for long.**

- `elevation.nationalmap.gov` answered HTTP 200 from here today, so your 502 was temporary.
- More importantly, use the **point clouds**:
  - The public Entwine copy on AWS, `https://s3-us-west-2.amazonaws.com/usgs-lidar-public/MA_CentralEastern_1_2021/`, covers all of Salem.
  - It has building returns classified (class 6) and needs no key.
- `tools/lidar_ept.py` (new, in the repo) reads it. A 70 m box takes about 16 s, with tiles cached in a work directory.

What it measured here, against your rule:

| Building | Your rule height | Lidar ridge | Note |
|---|---|---|---|
| 203 Essex St (1442) | 11.3 m | **20.2 m** | rule badly low downtown |
| 173 Essex St (11495) | 11.7 m | **17.8 m** | |
| 121 Essex St (483) | 7.1 m | **11.0 m** | |
| Custom House (3502) | 9.9 m | **18.3 m** | includes the cupola; eave about 11.7 m |
| Hamilton Hall (5150) | 12.0 m | 13.1 m | |
| Corwin House (7021) | 10.3 m | 10.5 m | |
| 311 Essex St (798) | 12.2 m | 10.3 m | rule high |
| Seven Gables (8112) | **none** | 9.6 m | landmark had no height at all |
| Derby Wharf Light (11359) | **none** | about 5.5 m | 0 class-6 returns; returns are classed as vegetation (4) |

**Method:**

1. For each footprint, take the class-6 returns inside a 0.5 m inset.
2. `height_m` = 98th percentile minus ground.
3. `eave_m`: the 15th percentile is only a rough first cut. Better: the median height of returns within 1 m of the outline, after alignment.
4. Ground: use our terrain cells (`dist/data/salem/terrain`), so heights sit on the game's ground. The script's class-2 median is only a cross-check.
5. Label the results `measured:3dep_lidar`, and add the source to `index.json` (USGS 3DEP, public domain, project name and URL).
6. Fall back to `estimated:stories_rule` only where there are fewer than 20 building returns. Small structures like the lighthouse may be mis-classed, so for footprints under 40 m² use all non-ground returns, then check them by hand.
7. Report how many buildings are measured, and the median gap between lidar and the rule by `form`.

**Also from lidar, as separate work:**

- **Roof shape:** a flat-roof test (low height spread inside the inset).
- **Gable vs hip:** from where the ridge runs. Where this disagrees with `roof_rule`, lidar wins (`measured:3dep_lidar`).
- **The 845 bare secondary buildings** (R4) get heights this way too.

### R2. Fix the use mapping [V]

- **Multi-unit forms labelled single-family: 1,375 buildings.** They are condo 747, two_family 471, three_family 77, apartment_low 70, multi_family 10.
  - Rule: if `form` is two/three-family, triple-decker, multi-family, condo or apartment, `use` = `residential_multi`.
  - Code 102 (condominium) is never `residential_single`.
- **Code prefixes.** Massachusetts DOR use codes are three digits; check whether Salem's data uses a fourth digit.
  - `uc.startswith("94")` and `("96")` cannot match 904 (private school) or 906 (religious). Those fall into the `"90"` → civic branch.
  - Housing authority (908) would also become civic.
  - Get Salem's real `USE_CODE, USE_DESC` pairs, using `returnDistinctValues` and those two fields only.
  - Publish a full code→use table in `index.json`, as you did for style and form.
- **"garage" is tested before "commercial"**, so repair and parking garages become outbuildings.
  - `use: "outbuilding"` must come only from the under-60 m² secondary rule or an explicit accessory code.
  - Three buildings fail this now [V], including a 7,818 m² warehouse at 53 Mason St and a 231 m², 2-storey mixed-use building at 146 Bridge St.
- **Form table fixes:**

  | Raw value | Mapped now | Should be |
  |---|---|---|
  | Govt. Bldg. | school | government |
  | Indust - Hvy | government | industrial |
  | Dormitory | store | other |
  | Gymnasium | store | other or school (by parcel use) |
  | Lodge | store | other |
  | Funeral Home | store | office |
  | Restaurant | mixed_use | restaurant |
  | Bathhouse | mixed_use | other |
  | Federalist | other | omit: it is a style, and is already in `style` |
  | Yard Items | government | omit: not a building |
  | Parking | government | omit, or garage for a structure |
  | Nursing Home | other | other is fine; hospital only if the parcel says so |

### R3. Party walls: confirm or drop [V]

As in 2a:

- edges shared within 0.5 m along at least 60% of their length stay as `measured:footprint_adjacency`;
- every other candidate needs lidar confirmation:
  1. align the footprint to its class-6 returns (small x/y shift for best overlap);
  2. sample the gap strip between the two outlines;
  3. if ground (class 2) or low returns make up more than 20% of the strip, it is a gap, not a party wall;
- confirmed edges are labelled `measured:3dep_lidar`;
- report the before/after counts, and show one Essex St block and one residential street (e.g. 311–313 Essex) in the PR.

The validator accepts an unshared party edge only with that label.

### R4. Secondary buildings and the principal choice

- **845 buildings of 60 m² or more** on multi-building parcels carry no use, form or height. Examples: 5934 (923 m²), 10179 (398 m²).
- **In 117 parcels** a non-principal building is over 1.5× the principal's area. Example: 11060 at 3,098 m², while the principal is 1,031 m².
- **Principal choice:**
  1. MHC point;
  2. otherwise the largest footprint whose front edge is on the address street;
  3. otherwise the largest overall.
  4. If another footprint is ≥ 1.5× the chosen one and ≥ 100 m², use the larger one unless MHC says otherwise.
- **Multi-building complexes** (apartments, schools, industry): give each other building of 60 m² or more:
  - the parcel's `use` and `form`, labelled `estimated:parcel_shared`, with a new source described in `index.json`;
  - no year and no storeys;
  - a lidar height.

### R5. Style when MHC lists several

- MHC lists styles alphabetically, so "first in the list" is arbitrary. Examples:
  - `Colonial Revival; First Period; Gothic Revival` → `colonial_revival`;
  - `Colonial Revival; Federal` → `colonial_revival`.
- **Rule:** pick the listed style whose period contains the construction year. Otherwise pick the earliest listed style. Approximate periods:

  | Style | Years |
  |---|---|
  | first_period | before 1725 |
  | georgian | 1725–1790 |
  | federal | 1780–1830 |
  | greek_revival | 1825–1860 |
  | gothic_revival | 1840–1880 |
  | italianate | 1845–1885 |
  | second_empire | 1855–1885 |
  | queen_anne | 1875–1910 |
  | shingle_style | 1880–1905 |
  | colonial_revival | 1890–1940 |
  | craftsman | 1900–1935 |

- Publish the rule.
- **Omissions to fix:**
  - `Bungalow; Craftsman` → `craftsman`;
  - `English Revival` → `tudor_revival`;
  - `Ranch`, `Cape` and `Post-war Suburban` → `postwar_traditional`;
  - ignore building-type words (`Row House`, `Triple-decker`, `Four-square`) when choosing a style.

### R6. Check roof and wall against references

- The 30-row table in your PR lists rule outputs; it is not a check.
- Take 30 buildings with something to check against:
  - MHC inventory forms (MACRIS PDFs describe materials);
  - lidar for roof shape;
  - or the owner's reference captures, cited by `drive_id`.
- Report the hit rate for `roof` and `wall` separately, and change the rules where they miss.
- Wall rule: don't give `clapboard` to post-1940 forms (`ranch`, `raised_ranch`, `split_level`); omit the field instead. The renderer has its own default.

### R7. Make the trade-name list easy to review

- The list is too broad. Many entries are defunct 19th/20th-century firms in the historic record, e.g. "Naumkeag Steam Cotton Company Boarding House" and "Henry, Dr. Thomas F. House and Office".
- Add these columns to `trade_names_review.csv`:
  - `year_built`;
  - `mhc_use`;
  - `matched_word`;
  - `suggestion`: `keep_historic` (firm gone, pre-1950 record) or `hold` (could be a current business).
- The owner decides; the list should take minutes to review, not an hour.

### R8. Landmarks must be complete [V]

- Each of the five needs `height_m`, `eave_m` (not for the lighthouse), `year_built`, `wall` and `roof_hex`.
- Seven Gables currently has no height or storeys. Its `form: museum` is labelled `recorded:macris`; name the MHC field it came from.

---

## 4. Process

- **Delivery:** a zip is fine. Add a `git format-patch` against the base commit, so it applies cleanly. Put the validator output and the R1–R8 before/after numbers in the PR text.
- **Data size:** the current data is fine.
- **Lidar cache:** never put the laz tiles in the repo.
- **Step 2 (landmarks):** this is separate and can run in parallel with R1–R8. See `FULL_AUDIT_2026-12-11.md` Part D:
  - `dist/3d/landmarks.js` through `FRONTAGES`;
  - use `kit` from `square.js`;
  - no edits to other owners' files.

  Your lidar numbers in R1 give you real ridge and eave heights for the five; use them.

## 5. Acceptance checklist for v3

- [ ] `python3 -I tools/check_attributes.py` → **0 errors** with the updated validator.
- [ ] Heights measured from 3DEP point clouds for most buildings, using our terrain as ground. `measured:3dep_lidar` count reported, plus the median difference from the rule by form.
- [ ] Use mapping fixed: multi-unit forms are `residential_multi`; full code→use table in `index.json`; outbuilding only for secondary structures under 60 m².
- [ ] Form table corrections applied.
- [ ] Party edges shared within 0.5 m, or confirmed by lidar. Before/after counts, plus one downtown and one residential example.
- [ ] Secondary buildings of 60 m² or more get `estimated:parcel_shared` use and form, plus a lidar height. Principal rule updated.
- [ ] Multi-style rule by construction year; omissions mapped.
- [ ] 30-building roof/wall check with hit rates.
- [ ] Trade-name CSV with the new columns.
- [ ] All five landmarks complete.
- [ ] Everything in section 1 still holds: privacy, reproducibility, years, addresses, front edges, roof colour.
