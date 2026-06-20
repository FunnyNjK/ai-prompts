using System.ComponentModel.DataAnnotations;

namespace MyApp.ViewModels;

/// <summary>
/// View model bound in forms — never the EF entity. Validated via data annotations
/// and checked with ModelState.IsValid in the controller.
/// </summary>
public class WidgetViewModel
{
    [Required]
    [StringLength(100, MinimumLength = 1)]
    [Display(Name = "Name")]
    public string Name { get; set; } = string.Empty;

    [Range(0, int.MaxValue)]
    [Display(Name = "Quantity")]
    public int Quantity { get; set; }
}
