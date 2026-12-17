import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import net.sf.jailer.ExecutionContext;
import net.sf.jailer.datamodel.DataModel;
import net.sf.jailer.util.CsvFile;

/** Build a separate, reusable Jailer model for browsing. No database connection. */
public class Subset {
    static final List<String> REQUIRED = List.of("table.csv", "column.csv", "association.csv");

    static Set<String> filter(Path file, Path out, Set<String> keep) throws IOException {
        var found = new HashSet<String>();
        String name = file.getFileName().toString();
        try (var reader = Files.newBufferedReader(file);
             var writer = Files.newBufferedWriter(out.resolve(name), StandardCharsets.UTF_8,
                     StandardOpenOption.CREATE_NEW)) {
            String line;
            while ((line = reader.readLine()) != null) {
                String trimmed = line.trim();
                if (trimmed.startsWith(CsvFile.BLOCK_INDICATOR) || line.startsWith("\ufeff"))
                    throw new IOException("Expected a single UTF-8 block without a BOM in " + file);
                if (!trimmed.isEmpty() && !trimmed.startsWith("#")) {
                    String[] cells = CsvFile.decodeLine(line);
                    String key = cells[0].trim();
                    if (!keep.contains(key)) continue;
                    if (name.equals("association.csv") &&
                            (cells.length < 2 || !keep.contains(cells[1].trim()))) continue;
                    found.add(key);
                }
                writer.write(line);  // preserve SQL, escaping, authors and other columns
                writer.newLine();
            }
        }
        return found;
    }

    public static void main(String[] args) throws Exception {
        if (args.length != 3)
            throw new IllegalArgumentException("Expected SOURCE_MODEL KEEP.txt NEW_MODEL");
        Path source = Path.of(args[0]).toRealPath();
        Path dest = Path.of(args[2]).toAbsolutePath().normalize();
        Path parent = dest.getParent().toRealPath();
        if (parent.startsWith(source) || Files.exists(dest, LinkOption.NOFOLLOW_LINKS))
            throw new IOException("Choose a new folder outside the source model");

        Set<String> keep = new LinkedHashSet<>();
        for (String s : Files.readAllLines(Path.of(args[1]))) {
            if (!s.trim().isEmpty()) keep.add(s.trim());
        }
        if (keep.isEmpty()) throw new IllegalArgumentException("Empty table list");
        Path stage = Files.createTempDirectory(parent, ".model-");
        try {
            for (String name : REQUIRED) {
                var selected = filter(source.resolve(name), stage, keep);
                if (!name.equals("association.csv") && !selected.containsAll(keep)) {
                    var absent = new LinkedHashSet<>(keep);
                    absent.removeAll(selected);
                    throw new IOException("Missing from " + name + ": " + absent);
                }
            }
            if (Files.exists(source.resolve("displayname.csv")))
                filter(source.resolve("displayname.csv"), stage, keep);

            // Column priorities can be model-wide. These settings do not define tables.
            for (String name : List.of("columnorder.csv", "comment.csv", "version.csv",
                    "exclude-tables.csv", "exclude-associations.csv", "exclude-from-deletion.csv",
                    "initial_data_tables.csv")) {
                if (Files.isRegularFile(source.resolve(name)))
                    Files.copy(source.resolve(name), stage.resolve(name));
            }
            String label = dest.getFileName().toString();
            if (label.startsWith("#")) throw new IOException("Choose a name without a leading #");
            Files.writeString(stage.resolve("modelname.csv"),
                    CsvFile.encodeCell(label) + "; " + System.currentTimeMillis() + "\n");

            var context = new ExecutionContext();
            context.setDatamodelFolder(stage.toString());
            DataModel model = new DataModel(context);
            if (!model.getName().equals(label) || model.getTables().size() != keep.size())
                throw new IOException("Model verification failed");
            for (String key : keep)
                if (model.getTable(key) == null) throw new IOException("Missing table: " + key);
            Files.move(stage, dest);
            System.out.println("Created " + dest + " with " + keep.size() + " tables");
        } finally {
            if (Files.exists(stage)) {
                try (var files = Files.list(stage)) {
                    for (Path file : files.toList()) Files.delete(file);
                }
                Files.delete(stage);
            }
        }
    }
}
