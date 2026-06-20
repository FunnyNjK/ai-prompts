using Microsoft.EntityFrameworkCore;
using MyApi.Contracts;
using MyApi.Data;

namespace MyApi.Services;

/// <summary>
/// Business logic, framework-agnostic. Controllers stay thin and delegate here.
/// Maps between EF entities and DTOs so entities never cross the HTTP boundary.
/// </summary>
public interface IWidgetService
{
    Task<IReadOnlyList<WidgetResponse>> GetAllAsync(CancellationToken ct);
    Task<WidgetResponse?> GetByIdAsync(int id, CancellationToken ct);
    Task<WidgetResponse> CreateAsync(CreateWidgetRequest request, CancellationToken ct);
}

public class WidgetService : IWidgetService
{
    private readonly AppDbContext _db;

    public WidgetService(AppDbContext db) => _db = db;

    public async Task<IReadOnlyList<WidgetResponse>> GetAllAsync(CancellationToken ct)
    {
        return await _db.Widgets
            .AsNoTracking()
            .Select(w => new WidgetResponse(w.Id, w.Name, w.Quantity))
            .ToListAsync(ct);
    }

    public async Task<WidgetResponse?> GetByIdAsync(int id, CancellationToken ct)
    {
        var widget = await _db.Widgets
            .AsNoTracking()
            .FirstOrDefaultAsync(w => w.Id == id, ct);

        return widget is null ? null : new WidgetResponse(widget.Id, widget.Name, widget.Quantity);
    }

    public async Task<WidgetResponse> CreateAsync(CreateWidgetRequest request, CancellationToken ct)
    {
        var widget = new Widget { Name = request.Name, Quantity = request.Quantity };

        _db.Widgets.Add(widget);
        await _db.SaveChangesAsync(ct);

        return new WidgetResponse(widget.Id, widget.Name, widget.Quantity);
    }
}
