using Microsoft.AspNetCore.Mvc;
using MyApp.Services;
using MyApp.ViewModels;

namespace MyApp.Controllers;

/// <summary>
/// Thin controller: parse the request, call the service, return a result.
/// No data access or business logic here.
/// </summary>
public class WidgetsController : Controller
{
    private readonly IWidgetService _widgets;

    public WidgetsController(IWidgetService widgets)
    {
        _widgets = widgets;
    }

    [HttpGet]
    public async Task<IActionResult> Index(CancellationToken cancellationToken)
    {
        var widgets = await _widgets.GetAllAsync(cancellationToken);
        return View(widgets);
    }

    [HttpGet]
    public IActionResult Create() => View(new WidgetViewModel());

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Create(WidgetViewModel model, CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid)
        {
            return View(model);
        }

        await _widgets.CreateAsync(model.Name, model.Quantity, cancellationToken);
        return RedirectToAction(nameof(Index));
    }
}
