namespace MyApi.Data;

/// <summary>EF Core entity. Stays inside the data layer — never returned over HTTP.</summary>
public class Widget
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public int Quantity { get; set; }
}
