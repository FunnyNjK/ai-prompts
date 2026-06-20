using MyApp.Models;

namespace MyApp.Services;

/// <summary>Business logic for widgets. Controllers depend on this, not on the DbContext.</summary>
public interface IWidgetService
{
    Task<IReadOnlyList<Widget>> GetAllAsync(CancellationToken cancellationToken = default);

    Task<Widget> CreateAsync(string name, int quantity, CancellationToken cancellationToken = default);
}
