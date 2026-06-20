using Microsoft.EntityFrameworkCore;
using MyApp.Data;
using MyApp.Models;

namespace MyApp.Services;

/// <summary>Default <see cref="IWidgetService"/>. Uses async EF Core APIs throughout.</summary>
public class WidgetService : IWidgetService
{
    private readonly AppDbContext _db;

    public WidgetService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<IReadOnlyList<Widget>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        return await _db.Widgets
            .AsNoTracking()
            .OrderByDescending(w => w.Id)
            .ToListAsync(cancellationToken);
    }

    public async Task<Widget> CreateAsync(string name, int quantity, CancellationToken cancellationToken = default)
    {
        var widget = new Widget { Name = name, Quantity = quantity };
        _db.Widgets.Add(widget);
        await _db.SaveChangesAsync(cancellationToken);
        return widget;
    }
}
