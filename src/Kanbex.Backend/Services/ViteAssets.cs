using System.Text;
using System.Text.Json;

namespace Kanbex.Backend.Services;

/// <summary>
/// Рендерит теги подключения React-сборки Vite вместо TechGems.ViteDotNet.
/// Development берёт модули с dev-сервера Vite, production — хешированные
/// файлы из <c>wwwroot/app</c> по <c>manifest.json</c>.
/// </summary>
public sealed class ViteAssets(IWebHostEnvironment environment, IConfiguration configuration)
{
    private const string EntryKey = "src/main.tsx";
    private const string DefaultDevServerUrl = "http://localhost:5173";

    public string Render()
    {
        if (environment.IsDevelopment())
        {
            return RenderDevScripts();
        }

        return RenderProductionAssets();
    }

    private string RenderDevScripts()
    {
        var devServer = (configuration["Vite:DevServerUrl"] ?? DefaultDevServerUrl).TrimEnd('/');

        return $"""
            <script type="module" src="{devServer}/@vite/client"></script>
            <script type="module" src="{devServer}/src/main.tsx"></script>
            """;
    }

    private string RenderProductionAssets()
    {
        var manifestPath = Path.Combine(environment.WebRootPath, "app", "manifest.json");

        if (!File.Exists(manifestPath))
        {
            throw new InvalidOperationException(
                $"Манифест Vite не найден: {manifestPath}. " +
                "Выполните `npm run build:backend --workspace @kanbex/frontend` перед запуском/публикацией.");
        }

        using var manifest = JsonDocument.Parse(File.ReadAllText(manifestPath));

        if (!manifest.RootElement.TryGetProperty(EntryKey, out var entry))
        {
            throw new InvalidOperationException(
                $"Манифест Vite не содержит entry '{EntryKey}': {manifestPath}. " +
                "Проверьте build.rollupOptions.input в vite.config.ts.");
        }

        var html = new StringBuilder();
        html.Append($"""<script type="module" src="/app/{entry.GetProperty("file").GetString()}"></script>""");

        if (entry.TryGetProperty("css", out var cssFiles))
        {
            foreach (var cssFile in cssFiles.EnumerateArray())
            {
                html.Append('\n').Append($"""<link rel="stylesheet" href="/app/{cssFile.GetString()}">""");
            }
        }

        return html.ToString();
    }
}
