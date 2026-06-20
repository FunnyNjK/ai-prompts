using FluentValidation;
using MyApi.Contracts;

namespace MyApi.Validation;

/// <summary>
/// Validates the create-widget request at the boundary. Wire FluentValidation
/// into the pipeline in Program.cs and return ProblemDetails on failure.
/// </summary>
public class CreateWidgetRequestValidator : AbstractValidator<CreateWidgetRequest>
{
    public CreateWidgetRequestValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty()
            .MaximumLength(100);

        RuleFor(x => x.Quantity)
            .GreaterThan(0)
            .LessThanOrEqualTo(10_000);
    }
}
