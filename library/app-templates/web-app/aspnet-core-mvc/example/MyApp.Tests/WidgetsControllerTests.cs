using System.Net;
using System.Net.Http;
using Microsoft.AspNetCore.Mvc.Testing;
using Xunit;

namespace MyApp.Tests;

/// <summary>
/// Integration tests that spin up the real app in-memory via WebApplicationFactory&lt;Program&gt;.
/// The factory uses the app's configured SQLite database; CustomWebApplicationFactory
/// (below) shows how to swap in a throwaway store for isolation.
/// </summary>
public class WidgetsControllerTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly CustomWebApplicationFactory _factory;

    public WidgetsControllerTests(CustomWebApplicationFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    public async Task Index_Returns_Success_And_Html()
    {
        var client = _factory.CreateClient();

        var response = await client.GetAsync("/Widgets");

        response.EnsureSuccessStatusCode();
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.StartsWith(
            "text/html",
            response.Content.Headers.ContentType?.MediaType is { } mediaType ? mediaType : string.Empty,
            StringComparison.OrdinalIgnoreCase);

        var body = await response.Content.ReadAsStringAsync();
        Assert.Contains("Widgets", body, StringComparison.Ordinal);
    }

    [Fact]
    public async Task Create_Get_Returns_Form()
    {
        var client = _factory.CreateClient();

        var response = await client.GetAsync("/Widgets/Create");

        response.EnsureSuccessStatusCode();
        var body = await response.Content.ReadAsStringAsync();
        Assert.Contains("Add widget", body, StringComparison.Ordinal);
    }
}
