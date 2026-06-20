using Asp.Versioning;
using Microsoft.AspNetCore.Mvc;
using MyApi.Contracts;
using MyApi.Services;

namespace MyApi.Controllers;

/// <summary>
/// Thin controller: HTTP concerns only, all logic delegated to the service.
/// Routes are versioned via Asp.Versioning (<c>/api/v1/widgets</c>).
/// </summary>
[ApiController]
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/widgets")]
[Produces("application/json")]
public class WidgetsController : ControllerBase
{
    private readonly IWidgetService _widgets;

    public WidgetsController(IWidgetService widgets) => _widgets = widgets;

    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<WidgetResponse>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<WidgetResponse>>> GetAll(CancellationToken ct)
    {
        return Ok(await _widgets.GetAllAsync(ct));
    }

    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(WidgetResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<WidgetResponse>> GetById(int id, CancellationToken ct)
    {
        var widget = await _widgets.GetByIdAsync(id, ct);
        return widget is null ? NotFound() : Ok(widget);
    }

    [HttpPost]
    [ProducesResponseType(typeof(WidgetResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<WidgetResponse>> Create(
        CreateWidgetRequest request,
        CancellationToken ct)
    {
        // FluentValidation runs in the pipeline; an invalid request returns 400 + ProblemDetails
        // before reaching this method.
        var created = await _widgets.CreateAsync(request, ct);
        return CreatedAtAction(nameof(GetById), new { id = created.Id, version = "1.0" }, created);
    }
}
