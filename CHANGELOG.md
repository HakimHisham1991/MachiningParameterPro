# Changelog

## [0.6.1] - 2026-12-22

### Fixed
- Corrected the Ø32 facemill `LPKT09T420TR-M13 MP2050` family to High Feed 2 - Insert Size 09 and cutting length (CL / APMXS) to 1.8 mm.

## [0.6.0] - 2026-12-22

### Added
- Added the Ø32 high feed facemill `LPKT09T420TR-M13 MP2050` on holder `R217.21-1632.RE-LP09.3A` for S12 titanium face milling, with fixed stickout 35 mm, CL 1.5 mm, and the supplied Seco limit rows.
- Added 32 mm to **Find Tool Diameter**. **Find Tool Type** now counts 3 facemills.

## [0.5.0] - 2026-12-22

### Added
- Added the Ø80 high feed facemill `SPKT140523TN-M14 MP2050` on holder `R220.21-0080-SP14.7A` for S12 titanium face milling, with fixed stickout 50 mm, Z 7, and the supplied Seco limit rows.
- Added 80 mm to **Find Tool Diameter**. **Find Tool Type** now counts 2 facemills.

### Changed
- When two tools share the same code, the **Tool** list adds the diameter so the Ø52 and Ø80 facemills stay distinct.

## [0.4.0] - 2026-12-22

### Added
- Added the Ø52 high feed facemill `SPKT140523TN-M14 MP2050` for S12 titanium face milling, with working-diameter based rpm and 14 Seco test rows.
- Added a **Holder** field, active for facemills only.
- Added 52 mm to **Find Tool Diameter**.

## [0.3.1] - 2026-12-22

### Changed
- The page subtitle now reads "Cutting parameter data advisor for CAM."
- Removed the **Coolant** row from the tool information list. Coolant media is still shown in the drill cutting results.
- Removed the **Data status** row (Provisional, scaled from Ø12) and the internal provisional flag.
- Removed the example-data note under the results when a drill is selected.

## [0.3.0] - 2026-12-22

### Added
- Added the Ø8 Seco Feedmax drill `SD205A-8.0-42-8R1-M` for S12 titanium solid drilling: feed/rev 0.115 - 0.178 (default 0.14 mm/rev) and cutting speed 29.6 - 59 (default 49 m/min), CL 42 mm, OAL 91 mm, default P 50 mm, with the 5 supplied Seco result rows.
- Added the Ø12 Seco Feedmax drill `SD205A-12.0-56-12R1-M` for S12 titanium solid drilling: feed/rev 0.152 - 0.237 (default 0.19 mm/rev) and cutting speed 30.5 - 60.9 (default 50 m/min), CL 56 mm, OAL 118 mm, default P 75 mm, with the 5 supplied Seco result rows.
- **Find Tool Type** now counts 3 drills.

## [0.2.2] - 2026-12-21

### Added
- **Find Tool Type** now shows how many tools of each type are in the catalog, for example Facemill (0), Endmill (3) and Drill (1).

### Changed
- The stickout length (P) range is now from the cutting length (CL) to OAL minus 20 mm, because at least 20 mm of the tool must stay clamped in the arbor or extension. For `SD205A-10.0-48-10R1-M` the range is [48 - 83].

### Fixed
- Corrected the default stickout length (P) of `SD205A-10.0-48-10R1-M` from 40 mm to 65 mm.

## [0.2.1] - 2026-12-21

### Fixed
- Corrected the cutting length (CL / APMXS) of `SD205A-10.0-48-10R1-M` from 26 mm to 48 mm.

## [0.2.0] - 2026-12-21

### Added
- Added the Ø10 Seco Feedmax drill `SD205A-10.0-48-10R1-M` for S12 titanium solid drilling, with feed/rev and cutting-speed ranges, default 0.17 mm/rev and 50 m/min, and the supplied Seco result rows.

### Changed
- Drill selection hides depth of cut and radial engagement, shows point angle, and reports feed/rev, coolant media, rpm, feed, and metal removal rate.

## [0.1.1] - 2026-12-21

### Changed
- Split the app into `MachiningParameterPro.html`, `MachiningParameterPro.css`, and `MachiningParameterPro.js`, and formatted the page structure and calculation code for easier editing.

## [0.1.0] - 2026-08-24

### Added
- Added **Find Tool Type** and **Find Tool Diameter** above **Tool**. Both filters narrow the catalog; Endmill and 12 mm show only `JS720120D2R050.0Z6-HXT`.

### Changed
- Keep the selected tool and its settings when it still matches the filters. If no tools match, clear the tool specs and cutting results until a matching tool is available.
