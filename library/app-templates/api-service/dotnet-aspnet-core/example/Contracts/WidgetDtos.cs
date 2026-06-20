namespace MyApi.Contracts;

/// <summary>Request body for creating a widget. DTOs are records and never EF entities.</summary>
public record CreateWidgetRequest(string Name, int Quantity);

/// <summary>Response shape returned to clients.</summary>
public record WidgetResponse(int Id, string Name, int Quantity);
