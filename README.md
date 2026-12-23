# MachiningParameterPro

**Cutting parameter data advisor for CAM.**

![Version](https://img.shields.io/badge/version-0.6.1-blue)
![Platform](https://img.shields.io/badge/platform-web%20browser-informational)
![Built with](https://img.shields.io/badge/built%20with-HTML%20%7C%20CSS%20%7C%20JavaScript-orange)
![Build](https://img.shields.io/badge/build-none%20required-success)
![License](https://img.shields.io/badge/license-MIT-green)

MachiningParameterPro is a browser-based web app for CAM programmers machining titanium. Pick a tool, adjust the cut, and get the valid parameter window, spindle speed, feed and metal removal rate, based on Seco tooling data.

[Quick start](#quick-start) · [Features](#features) · [Tool catalog](#tool-catalog) · [How to use](#how-to-use) · [Release notes](CHANGELOG.md)

## Features

- **Fast tool selection.** Filter by tool type and diameter. Each type shows how many tools are in the catalog.
- **Live calculation.** Spindle speed, feed and removal rate update as you type.
- **Valid ranges.** Each input shows its allowed window and flags values outside it.
- **Machine limit warnings.** Set your maximum rpm and feed to catch conditions your machine cannot run.
- **Three processes.** Side milling, high feed face milling and solid drilling.
- **Stickout check.** P must be between the cutting length (CL) and overall length (OAL) minus 20 mm, so enough of the tool stays clamped. Facemill stickout is fixed.
- **Data comparison.** Compare the app's results with the stored Seco test rows.
- **No setup.** No installation, build step or server.

## Quick start

1. Download or clone this repository.
2. Keep these files in the same folder:
   - `MachiningParameterPro.html`
   - `MachiningParameterPro.css`
   - `MachiningParameterPro.js`
3. Open `MachiningParameterPro.html` in a web browser.

## How to use

1. Choose **Find Tool Type** and **Find Tool Diameter** to narrow the **Tool** list.
2. Select the tool, material and operation.
3. Enter the stickout length and your machine limits.
4. Adjust the cutting parameters:
   - Milling: depth of cut (ap), radial engagement (ae), feed per tooth and cutting speed.
   - Drilling: feed per revolution and cutting speed.
5. Read the **Calculated conditions** panel and resolve any warnings.

Use **Reset to defaults** to restore the starting values for the selected tool.

## Tool catalog

Material: **S12 titanium, medium alloyed (α+β)**, with emulsion coolant.

| Type | Ø (mm) | Tool | Holder | CL (mm) | OAL (mm) |
|---|---:|---|---|---:|---:|
| Endmill | 8 | `JS720080D2R050.0Z6-HXT` * | | 23 | 63 |
| Endmill | 10 | `JS720100D2R050.0Z6-HXT` * | | 26 | 72 |
| Endmill | 12 | `JS720120D2R050.0Z6-HXT` | | 30 | 83 |
| Drill | 8 | `SD205A-8.0-42-8R1-M` | | 42 | 91 |
| Drill | 10 | `SD205A-10.0-48-10R1-M` | | 48 | 103 |
| Drill | 12 | `SD205A-12.0-56-12R1-M` | | 56 | 118 |
| Facemill | 32 | `LPKT09T420TR-M13 MP2050` | `R217.21-1632.RE-LP09.3A` | 1.8 | 35 |
| Facemill | 52 | `SPKT140523TN-M14 MP2050` | `R220.21-0052-SP14.5A` | 1.8 | 40 |
| Facemill | 80 | `SPKT140523TN-M14 MP2050` | `R220.21-0080-SP14.7A` | 1.8 | 50 |

\* Provisional: the Ø8 and Ø10 endmill data is scaled from larger tool data, with one verified Seco point each.

Reamers and taps, and the 6 mm and 16 mm diameter filters, have no tools yet.

## Project structure

```text
├── MachiningParameterPro.html   # Page structure
├── MachiningParameterPro.css    # Layout and appearance
├── MachiningParameterPro.js     # Tool catalog, filters and calculations
├── CHANGELOG.md                 # Release notes
├── LICENSE.txt                  # MIT license
├── PROMPT/                      # Development prompt history
└── README.md
```

## Important notice

This app is an advisory aid. It does not check chatter, tool strength or collisions. Verify the tool, material, setup and machine limits against current manufacturer data before machining.

## License

Released under the [MIT License](LICENSE.txt). Copyright © 2026 HakimHisham1991.
