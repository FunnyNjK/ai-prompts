using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using MyApi.Contracts;
using MyApi.Data;
using Xunit;

namespace MyApi.Tests;

/// <summary>
/// Integration tests booting the real app via WebApplicationFactory&lt;Program&gt;,
/// swapping the database for a fresh in-memory store per factory.
/// </summary>
public class WidgetsApiTests : IClassFixture<WidgetsApiTests.ApiFactory>
{
    private readonly HttpClient _client;

    public WidgetsApiTests(ApiFactory factory) => _client = factory.CreateClient();

    [Fact]
    public async Task Post_then_get_round_trips_a_widget()
    {
        var create = await _client.PostAsJsonAsync(
            "/api/v1/widgets",
            new CreateWidgetRequest("Cog", 5));

        Assert.Equal(HttpStatusCode.Created, create.StatusCode);

        var created = await create.Content.ReadFromJsonAsync<WidgetResponse>();
        Assert.NotNull(created);
        Assert.Equal("Cog", created!.Name);
        Assert.Equal(5, created.Quantity);
        Assert.True(created.Id > 0);

        var get = await _client.GetAsync($"/api/v1/widgets/{created.Id}");
        get.EnsureSuccessStatusCode();

        var fetched = await get.Content.ReadFromJsonAsync<WidgetResponse>();
        Assert.Equal(created.Id, fetched!.Id);
    }

    [Fact]
    public async Task Post_with_invalid_payload_returns_400()
    {
        var response = await _client.PostAsJsonAsync(
            "/api/v1/widgets",
            new CreateWidgetRequest("", 0)); // fails the validator

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Get_missing_widget_returns_404()
    {
        var response = await _client.GetAsync("/api/v1/widgets/999999");
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    /// <summary>Boots the API and replaces the configured DbContext with a unique in-memory database.</summary>
    public class ApiFactory : WebApplicationFactory<Program>
    {
        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            builder.ConfigureServices(services =>
            {
                var descriptor = services.SingleOrDefault(
                    d => d.ServiceType == typeof(DbContextOptions<AppDbContext>));
                if (descriptor is not null)
                {
                    services.Remove(descriptor);
                }

                services.AddDbContext<AppDbContext>(options =>
                    options.UseInMemoryDatabase($"tests-{Guid.NewGuid()}"));
            });
        }
    }
}
