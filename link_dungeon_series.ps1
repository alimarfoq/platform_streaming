
$baseUrl = "http://localhost:8083"

# 1. Create Series if not exists
$seriesTitle = "Dungeon Meshi"
$seriesBody = @{
    title        = $seriesTitle
    description  = "Adventurers explore a dungeon while cooking monsters for survival."
    thumbnailUrl = "https://picsum.photos/seed/dungeon/300/450"
} | ConvertTo-Json

Write-Host "Checking/Creating Series: $seriesTitle"
try {
    # Check if exists (by hacking search, ideally we search first)
    # Simple approach: Try create, if error assume exists or check return
    $series = Invoke-RestMethod -Uri "$baseUrl/series" -Method Post -Body $seriesBody -ContentType "application/json"
    Write-Host "Series Created/Returned: $($series.id)"
    $seriesId = $series.id
}
catch {
    Write-Host "Error creating series (might exist): $_"
    # Try to find it via search if create failed? Or just assume ID if we knew it.
    # For now, let's assume it was created or we need to look it up manually if this fails.
    # But better: Search for it.
    try {
        $searchResults = Invoke-RestMethod -Uri "$baseUrl/series/search?q=Dungeon" -Method Get
        if ($searchResults.Count -gt 0) {
            $seriesId = $searchResults[0].id
            Write-Host "Found existing series ID: $seriesId"
        }
    }
    catch {
        Write-Host "Could not find series."
        exit
    }
}

if (-not $seriesId) {
    Write-Host "No Series ID found. Exiting."
    exit
}

# 2. Find Episodes with "Dungeon" in title
Write-Host "Finding Dungeon episodes..."
$allContent = Invoke-RestMethod -Uri "$baseUrl/search?q=Dungeon" -Method Get

if ($allContent.Count -eq 0) {
    Write-Host "No episodes found with 'Dungeon' in title. Creating sample episodes..."
    $ep1 = @{
        title        = "Dungeon Meshi Ep 1"
        description  = "Eating monsters in the dungeon."
        videoUrl     = "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
        thumbnailUrl = "https://picsum.photos/seed/dungeon1/300/200"
        seriesName   = $seriesTitle
        series       = @{ id = $seriesId }
        type         = "VIDEO"
    } | ConvertTo-Json
    Invoke-RestMethod -Uri "$baseUrl/" -Method Post -Body $ep1 -ContentType "application/json" | Out-Null
    
    $ep2 = @{
        title        = "Dungeon Meshi Ep 2"
        description  = "Cooking basilisk."
        videoUrl     = "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4"
        thumbnailUrl = "https://picsum.photos/seed/dungeon2/300/200"
        seriesName   = $seriesTitle
        series       = @{ id = $seriesId }
        type         = "VIDEO"
    } | ConvertTo-Json
    Invoke-RestMethod -Uri "$baseUrl/" -Method Post -Body $ep2 -ContentType "application/json" | Out-Null
    
    # Re-fetch
    $allContent = Invoke-RestMethod -Uri "$baseUrl/search?q=Dungeon" -Method Get
}

# 3. Update them
foreach ($item in $allContent) {
    Write-Host "Updating '$($item.title)' to Series ID $seriesId"
    
    # We need to preserve other fields, so we just set series object
    $item.series = @{ id = $seriesId }
    # Also set legacy field for safety if used
    $item.seriesName = $seriesTitle
    
    $jsonBody = $item | ConvertTo-Json -Depth 10
    
    try {
        Invoke-RestMethod -Uri "$baseUrl/$($item.id)" -Method Put -Body $jsonBody -ContentType "application/json" | Out-Null
        Write-Host "  -> Success"
    }
    catch {
        Write-Host "  -> Failed to update: $_"
    }
}

Write-Host "Migration Done."
