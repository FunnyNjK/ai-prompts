using Microsoft.EntityFrameworkCore;

namespace MyApi.Data;

/// <summary>
/// EF Core DbContext. Register with a provider in Program.cs, e.g.
/// <c>builder.Services.AddDbContext&lt;AppDbContext&gt;(o => o.UseNpgsql(connString));</c>
/// The integration test swaps in the in-memory provider.
/// </summary>
public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<Widget> Widgets => Set<Widget>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Widget>(entity =>
        {
            entity.HasKey(w => w.Id);
            entity.Property(w => w.Name).IsRequired().HasMaxLength(100);
        });
    }
}
