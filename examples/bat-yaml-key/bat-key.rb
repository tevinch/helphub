#!/usr/bin/env ruby
require "psych"

# Keep the key node too. Printing only the value would lose the service name.
def locate(node, path)
  first = node
  path.split(".", -1).each do |part|
    abort "empty path component" if part.empty?
    case node
    when Psych::Nodes::Mapping
      pairs = node.children.each_slice(2).select do |key, _|
        key.scalar? && key.value == part
      end
      abort "duplicate key: #{part}" if pairs.size > 1
      first, node = pairs.first
    when Psych::Nodes::Sequence
      abort "expected an array index" unless part.match?(/\A(?:0|[1-9]\d*)\z/)
      index = part.to_i
      first = node = index < node.children.size ? node.children[index] : nil
    else
      abort "cannot descend into this value"
    end
    abort "path not found: #{path}" unless node
  end
  [first, node]
end

def excerpt(text, first, last)
  # A block collection can end at its next sibling. Stop at its last child
  # instead, keeping any closing bracket on a flow collection.
  while (last.mapping? || last.sequence?) && last.style == last.class::BLOCK
    last = last.children.last
  end

  lines = text.lines(chomp: true)
  stop = last.end_line
  if last.end_column.zero? && stop > first.start_line
    stop -= 1
  else
    tail = lines[stop][last.end_column..]
    lines[stop] = lines[stop][...last.end_column] unless tail.match?(/\A\s*(?:#.*)?\z/)
  end
  selected = lines[first.start_line..stop]
  margin = first.start_column
  selected[0] = selected.first[margin..]
  selected.drop(1).each { |line| line.delete_prefix!(" " * margin) }
  selected.join("\n") + "\n"
end

flag, path, file = ARGV
abort "usage: ruby bat-key.rb --key services.web file.yml" unless
  ARGV.size == 3 && flag == "--key" && !path.empty?

begin
  text = File.read(file, encoding: "bom|utf-8")
  docs = Psych.parse_stream(text).children
  abort "expected one YAML document" unless docs.size == 1
  output = excerpt(text, *locate(docs.first.root, path))
  IO.popen(["bat", "--language=yaml", "-"], "w") { |pipe| pipe.write(output) }
  exit($?.exitstatus || 1)
rescue Psych::SyntaxError => e
  abort "invalid YAML at line #{e.line}"
rescue SystemCallError => e
  abort e.message
end
