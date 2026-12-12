# Render the existing Kanban on Pages without maintaining a second ticket list.
root = File.expand_path("..", __dir__)
readme = File.read(File.join(root, "README.md"), encoding: "UTF-8")
kanban = readme[/^## Kanban des tickets\s*\n.*?(?=^## |\z)/m]
abort "Section Kanban introuvable dans README.md" unless kanban&.include?("```mermaid\nkanban")
page = kanban.sub(/^## /, "# ").gsub("](docs/", "](")
File.write(File.join(root, "docs", "kanban.md"), page, encoding: "UTF-8")
