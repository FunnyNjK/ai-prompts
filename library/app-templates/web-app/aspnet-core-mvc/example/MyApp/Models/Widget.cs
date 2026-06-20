namespace MyApp.Models;

/// <summary>
/// Domain entity persisted by EF Core. Not bound directly to views/forms —
/// controllers map to/from view models (see ViewModels/WidgetViewModel).
/// </summary>
public class Widget
{
    public int Id { get; set; }

    public string Name { get; set; } = string.Empty;

    public int Quantity { get; set; }

    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
}
