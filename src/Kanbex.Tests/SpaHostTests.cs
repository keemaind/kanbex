using System.Net;
using Microsoft.AspNetCore.Mvc.Testing;
using Xunit;

namespace Kanbex.Tests;

public sealed class SpaHostTests : IClassFixture<KanbexApiFactory>
{
    private readonly KanbexApiFactory _factory;

    public SpaHostTests(KanbexApiFactory factory)
    {
        _factory = factory;
    }

    [Theory]
    [InlineData("/login")]
    [InlineData("/register")]
    [InlineData("/settings")]
    [InlineData("/board")]
    [InlineData("/boards")]
    [InlineData("/boards/not-a-guid")]
    [InlineData("/board/11111111-1111-1111-1111-111111111111")]
    [InlineData("/boards/11111111-1111-1111-1111-111111111111")]
    [InlineData("/share/11111111-1111-1111-1111-111111111111")]
    [InlineData("/library")]
    [InlineData("/missing-page")]
    public async Task ClientRoutes_ServeSpaHost(string path)
    {
        using var client = _factory.CreateClient();

        var response = await client.GetAsync(path);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("text/html", response.Content.Headers.ContentType?.MediaType);
    }

    [Theory]
    [InlineData("/api/missing-endpoint")]
    [InlineData("/api/boards/11111111-1111-1111-1111-111111111111/missing")]
    public async Task UnknownApiRoute_ReturnsNotFound(string path)
    {
        using var client = _factory.CreateClient();

        var response = await client.GetAsync(path);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }
}
