using Kanbex.Backend.Services;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.FileProviders;
using Xunit;

namespace Kanbex.Tests;

public sealed class ViteAssetsTests : IDisposable
{
    private readonly string _webRoot = Path.Combine(Path.GetTempPath(), $"kanbex-vite-{Guid.NewGuid():N}");

    public ViteAssetsTests()
    {
        Directory.CreateDirectory(Path.Combine(_webRoot, "app"));
    }

    public void Dispose()
    {
        Directory.Delete(_webRoot, recursive: true);
    }

    [Fact]
    public void Development_RendersDevServerScripts()
    {
        var assets = CreateAssets("Development");

        var html = assets.Render();

        Assert.Contains("""<script type="module" src="http://localhost:5173/@vite/client"></script>""", html);
        Assert.Contains("""<script type="module" src="http://localhost:5173/src/main.tsx"></script>""", html);
    }

    [Fact]
    public void Development_UsesConfiguredDevServerUrl()
    {
        var assets = CreateAssets("Development", new Dictionary<string, string?>
        {
            ["Vite:DevServerUrl"] = "http://localhost:5199/",
        });

        var html = assets.Render();

        Assert.Contains(@"src=""http://localhost:5199/@vite/client""", html);
        Assert.Contains(@"src=""http://localhost:5199/src/main.tsx""", html);
    }

    [Fact]
    public void Production_RendersHashedJsAndCssFromManifest()
    {
        WriteManifest("""
            {
              "src/main.tsx": {
                "file": "main.CxoygObE.js",
                "name": "main",
                "src": "src/main.tsx",
                "isEntry": true,
                "css": ["main.BjNq0n5X.css"]
              }
            }
            """);
        var assets = CreateAssets("Production");

        var html = assets.Render();

        Assert.Contains("""<script type="module" src="/app/main.CxoygObE.js"></script>""", html);
        Assert.Contains("""<link rel="stylesheet" href="/app/main.BjNq0n5X.css">""", html);
    }

    [Fact]
    public void Production_WithoutCss_RendersOnlyScript()
    {
        WriteManifest("""
            {
              "src/main.tsx": {
                "file": "main.js",
                "src": "src/main.tsx",
                "isEntry": true
              }
            }
            """);
        var assets = CreateAssets("Production");

        var html = assets.Render();

        Assert.Contains("""<script type="module" src="/app/main.js"></script>""", html);
        Assert.DoesNotContain("<link", html);
    }

    [Fact]
    public void Production_MissingManifest_ThrowsActionableError()
    {
        var assets = CreateAssets("Production");

        var error = Assert.Throws<InvalidOperationException>(() => assets.Render());

        Assert.Contains("build:backend", error.Message);
        Assert.Contains("manifest.json", error.Message);
    }

    [Fact]
    public void Production_MissingEntry_ThrowsActionableError()
    {
        WriteManifest("""
            {
              "src/other.tsx": {
                "file": "other.js",
                "src": "src/other.tsx",
                "isEntry": true
              }
            }
            """);
        var assets = CreateAssets("Production");

        var error = Assert.Throws<InvalidOperationException>(() => assets.Render());

        Assert.Contains("src/main.tsx", error.Message);
    }

    private void WriteManifest(string json) =>
        File.WriteAllText(Path.Combine(_webRoot, "app", "manifest.json"), json);

    private ViteAssets CreateAssets(string environmentName, Dictionary<string, string?>? settings = null)
    {
        var configuration = new ConfigurationBuilder()
            .AddInMemoryCollection(settings ?? [])
            .Build();

        return new ViteAssets(new TestWebHostEnvironment(environmentName, _webRoot), configuration);
    }

    private sealed class TestWebHostEnvironment(string environmentName, string webRootPath) : IWebHostEnvironment
    {
        public string EnvironmentName { get; set; } = environmentName;

        public string ApplicationName { get; set; } = "Kanbex.Tests";

        public string WebRootPath { get; set; } = webRootPath;

        public IFileProvider WebRootFileProvider { get; set; } = new NullFileProvider();

        public string ContentRootPath { get; set; } = webRootPath;

        public IFileProvider ContentRootFileProvider { get; set; } = new NullFileProvider();
    }
}
