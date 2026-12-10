// Run with Tiled's --evaluate option. Both paths refer to JSON maps.
const args = tiled.scriptArguments;
if (args.length !== 2 || !args.every(path => path.toLowerCase().endsWith(".tmj")))
    throw new Error("Supply a source .tmj path and a new .tmj output path.");
const input = args[0], output = args[1];
if (!File.exists(input) || File.exists(output))
    throw new Error("The source must exist and the destination must be a new file.");
const json = tiled.mapFormat("json");
const map = json.read(input);
if (!map) throw new Error("Tiled could not read the source map.");

function removeGuides(group) {
    for (let i = group.layerCount - 1; i >= 0; --i) {
        const layer = group.layerAt(i);
        if (layer.isImageLayer && layer.property("layoutGuide") === true)
            group.removeLayerAt(i);
        else if (layer.isGroupLayer)
            removeGuides(layer);
    }
}
removeGuides(map);
const error = json.write(map, output);
if (error) throw new Error(error);
