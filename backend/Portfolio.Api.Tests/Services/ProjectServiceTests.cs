using Microsoft.EntityFrameworkCore;
using Portfolio.Api.Data;
using Portfolio.Api.DTOs;
using Portfolio.Api.Models;
using Portfolio.Api.Services;

namespace Portfolio.Api.Tests.Services;

public class ProjectServiceTests
{
    private readonly string _databaseName = Guid.NewGuid().ToString();

    private PortfolioDbContext CreateDbContext()
    {
        var options = new DbContextOptionsBuilder<PortfolioDbContext>()
            .UseInMemoryDatabase(_databaseName)
            .Options;

        return new PortfolioDbContext(options);
    }

    private static Project NewProject(string title) => new()
    {
        Title = title,
        Description = $"Beschrijving van {title}",
        Category = "Web",
        Technologies = ["C#", "React"],
        GitHubUrl = "https://github.com/example/portfolio",
        LiveUrl = "https://example.com",
        Date = new DateTime(2026, 11, 1)
    };

    private async Task<List<Project>> SeedAsync(params Project[] projects)
    {
        await using var dbContext = CreateDbContext();
        dbContext.Projects.AddRange(projects);
        await dbContext.SaveChangesAsync();
        return projects.ToList();
    }

    [Fact]
    public async Task GetAllAsync_ReturnsAllProjectsOrderedById_WhenProjectsExist()
    {
        var seeded = await SeedAsync(NewProject("Eerste"), NewProject("Tweede"));
        await using var dbContext = CreateDbContext();
        var service = new ProjectService(dbContext);

        var result = await service.GetAllAsync();

        Assert.Equal(2, result.Count);
        Assert.Equal(seeded.Select(project => project.Id).Order(), result.Select(project => project.Id));
        Assert.Equal(["Eerste", "Tweede"], result.Select(project => project.Title));
    }

    [Fact]
    public async Task GetAllAsync_ReturnsEmptyList_WhenNoProjectsExist()
    {
        await using var dbContext = CreateDbContext();
        var service = new ProjectService(dbContext);

        var result = await service.GetAllAsync();

        Assert.NotNull(result);
        Assert.Empty(result);
    }

    [Fact]
    public async Task GetByIdAsync_ReturnsMappedProject_WhenProjectExists()
    {
        var project = (await SeedAsync(NewProject("Portfolio"))).Single();
        await using var dbContext = CreateDbContext();
        var service = new ProjectService(dbContext);

        var result = await service.GetByIdAsync(project.Id);

        Assert.NotNull(result);
        Assert.Equal(project.Id, result.Id);
        Assert.Equal(project.Title, result.Title);
        Assert.Equal(project.Description, result.Description);
        Assert.Equal(project.Category, result.Category);
        Assert.Equal(project.Technologies, result.Technologies);
        Assert.Equal(project.GitHubUrl, result.GitHubUrl);
        Assert.Equal(project.LiveUrl, result.LiveUrl);
        Assert.Equal(project.Date, result.Date);
    }

    [Fact]
    public async Task GetByIdAsync_ReturnsNull_WhenProjectDoesNotExist()
    {
        await SeedAsync(NewProject("Portfolio"));
        await using var dbContext = CreateDbContext();
        var service = new ProjectService(dbContext);

        var result = await service.GetByIdAsync(999);

        Assert.Null(result);
    }

    [Fact]
    public async Task CreateAsync_SavesProjectAndReturnsDto_WhenDtoIsValid()
    {
        var dto = new CreateProjectDto
        {
            Title = "Nieuw project",
            Description = "Een nieuw project",
            Category = "Web",
            Technologies = ["TypeScript", "Vite"],
            GitHubUrl = "https://github.com/example/nieuw",
            LiveUrl = "https://nieuw.example.com",
            Date = new DateTime(2026, 12, 1)
        };
        await using var dbContext = CreateDbContext();
        var service = new ProjectService(dbContext);

        var result = await service.CreateAsync(dto);

        Assert.True(result.Id > 0);
        Assert.Equal(dto.Title, result.Title);
        Assert.Equal(dto.Technologies, result.Technologies);
        await using var verifyContext = CreateDbContext();
        var saved = await verifyContext.Projects.SingleAsync();
        Assert.Equal(result.Id, saved.Id);
        Assert.Equal(dto.Title, saved.Title);
        Assert.Equal(dto.Description, saved.Description);
        Assert.Equal(dto.Category, saved.Category);
        Assert.Equal(dto.Technologies, saved.Technologies);
        Assert.Equal(dto.GitHubUrl, saved.GitHubUrl);
        Assert.Equal(dto.LiveUrl, saved.LiveUrl);
        Assert.Equal(dto.Date, saved.Date);
    }

    [Fact]
    public async Task CreateAsync_SavesNullUrls_WhenOptionalUrlsAreMissing()
    {
        var dto = new CreateProjectDto
        {
            Title = "Zonder links",
            Description = "Project zonder links",
            Category = "Web"
        };
        await using var dbContext = CreateDbContext();
        var service = new ProjectService(dbContext);

        var result = await service.CreateAsync(dto);

        Assert.Null(result.GitHubUrl);
        Assert.Null(result.LiveUrl);
        Assert.Empty(result.Technologies);
        await using var verifyContext = CreateDbContext();
        var saved = await verifyContext.Projects.SingleAsync();
        Assert.Null(saved.GitHubUrl);
        Assert.Null(saved.LiveUrl);
    }

    [Fact]
    public async Task UpdateAsync_ReturnsTrueAndSavesChanges_WhenProjectExists()
    {
        var project = (await SeedAsync(NewProject("Oud"))).Single();
        var dto = new UpdateProjectDto
        {
            Title = "Bijgewerkt",
            Description = "Nieuwe beschrijving",
            Category = "Applicatie",
            Technologies = ["ASP.NET Core"],
            GitHubUrl = null,
            LiveUrl = "https://bijgewerkt.example.com",
            Date = new DateTime(2026, 12, 2)
        };
        await using var dbContext = CreateDbContext();
        var service = new ProjectService(dbContext);

        var result = await service.UpdateAsync(project.Id, dto);

        Assert.True(result);
        await using var verifyContext = CreateDbContext();
        var saved = await verifyContext.Projects.SingleAsync();
        Assert.Equal(project.Id, saved.Id);
        Assert.Equal(dto.Title, saved.Title);
        Assert.Equal(dto.Description, saved.Description);
        Assert.Equal(dto.Category, saved.Category);
        Assert.Equal(dto.Technologies, saved.Technologies);
        Assert.Null(saved.GitHubUrl);
        Assert.Equal(dto.LiveUrl, saved.LiveUrl);
        Assert.Equal(dto.Date, saved.Date);
    }

    [Fact]
    public async Task UpdateAsync_ReturnsFalseAndChangesNothing_WhenProjectDoesNotExist()
    {
        var project = (await SeedAsync(NewProject("Bestaand"))).Single();
        var dto = new UpdateProjectDto { Title = "Bijgewerkt", Description = "Beschrijving", Category = "Web" };
        await using var dbContext = CreateDbContext();
        var service = new ProjectService(dbContext);

        var result = await service.UpdateAsync(999, dto);

        Assert.False(result);
        await using var verifyContext = CreateDbContext();
        var saved = await verifyContext.Projects.SingleAsync();
        Assert.Equal(project.Id, saved.Id);
        Assert.Equal("Bestaand", saved.Title);
    }

    [Fact]
    public async Task DeleteAsync_ReturnsTrueAndRemovesProject_WhenProjectExists()
    {
        var projects = await SeedAsync(NewProject("Verwijderen"), NewProject("Behouden"));
        await using var dbContext = CreateDbContext();
        var service = new ProjectService(dbContext);

        var result = await service.DeleteAsync(projects[0].Id);

        Assert.True(result);
        await using var verifyContext = CreateDbContext();
        var remaining = await verifyContext.Projects.SingleAsync();
        Assert.Equal(projects[1].Id, remaining.Id);
        Assert.Equal("Behouden", remaining.Title);
    }

    [Fact]
    public async Task DeleteAsync_ReturnsFalseAndKeepsProjects_WhenProjectDoesNotExist()
    {
        await SeedAsync(NewProject("Bestaand"));
        await using var dbContext = CreateDbContext();
        var service = new ProjectService(dbContext);

        var result = await service.DeleteAsync(999);

        Assert.False(result);
        await using var verifyContext = CreateDbContext();
        Assert.Equal(1, await verifyContext.Projects.CountAsync());
    }
}
