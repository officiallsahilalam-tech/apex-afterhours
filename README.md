# Apex Afterhours
Original single-player WebGL arcade racer. Three closed circuits, five computer-controlled rivals, lap timing, a minimap, nitro and personal bests saved separately per circuit in this browser.

## Play
Open dist/index.html from the source checkout, or index.html from the extracted release ZIP. Keep the files together. A modern browser with WebGL enabled is required. The game runs entirely on your device. The opening view is the paddock. Pick a circuit and start the race, then hold the accelerator when the countdown ends.

Desktop: W / Up accelerates, S / Down brakes, A and D / Left and Right steer. Hold Shift or Space with the accelerator for nitro. P or Escape pauses/resumes. On touch screens hold Gas with your right thumb and steer with your left. NOS and Gas together activate nitro. Landscape gives a wider view of corners. Sound is optional. A brake lifts speed quickly on tighter bends. Grass and contact with other cars cost speed. Nitro recharges while inactive. Positions at the finish line determine the result.

Emerald Canopy and Lost Temple have two laps each. Moonvine Pass has three laps and the fastest AI. All circuits are available from the paddock.

## Apne GitHub se publish karein
ZIP extract karein. GitHub mein ek public repository banayein. Extracted files ko repository root mein upload aur commit karein. index.html aur JS/CSS files ek hi folder mein honi chahiye. Settings > Pages > Deploy from a branch > main > / (root) > Save. Deployment complete hone par Visit site link kholen. Agar branch ka naam alag hai to apni files wali branch select karein. Build command ya API key ki zaroorat nahi hai.

## Source
race.js contains the circuit layout, opponents and driving simulation. world.js renders vehicle geometry, roads, track furniture and graphics shaders. jungle.js builds the rainforest canopy, ferns, temple ruins and hills. app.js handles controls, HUD, sound, menus and race progression. style.css controls layout and touch controls. The Ferrari 458 Italia model, photographic forest panorama, foliage, bark and asphalt textures are bundled for offline play. See CREDITS.html for attribution and source links. Render resolution follows the display with a maximum render target of 2560 × 1600 and up to 2× device pixel ratio.

car-data.js and texture-data.js contain the optimized vehicle geometry and embedded images. Include these files and CREDITS.html when publishing.
