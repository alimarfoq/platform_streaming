
$baseUrl = "http://localhost:8083"

function New-Series {
    param($title, $desc, $thumb)
    $body = @{
        title        = $title
        description  = $desc
        thumbnailUrl = $thumb
    } | ConvertTo-Json
    
    try {
        $response = Invoke-RestMethod -Uri "$baseUrl/series" -Method Post -Body $body -ContentType "application/json"
        Write-Host "Created Series: $title (ID: $($response.id))"
        return $response
    }
    catch {
        Write-Host "Error creating series $title : $_"
        return $null
    }
}

function New-Episode {
    param($title, $seriesId, $seriesName)
    $body = @{
        title        = $title
        description  = "Episode description for $title"
        videoUrl     = "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
        thumbnailUrl = "https://picsum.photos/seed/$title/300/200"
        seriesName   = $seriesName
        series       = @{ id = $seriesId }
        type         = "VIDEO"
    } | ConvertTo-Json
    
    try {
        Invoke-RestMethod -Uri "$baseUrl/" -Method Post -Body $body -ContentType "application/json" | Out-Null
        Write-Host "  -> Added Episode: $title"
    }
    catch {
        Write-Host "  -> Error adding episode $title : $_"
    }
}

Write-Host "Populating Data..."

# Series 1
$s1 = New-Series "DevQuest" "A journey into coding" "https://picsum.photos/seed/devquest/300/450"
if ($s1) {
    New-Episode "DevQuest Ep1: The Beginning" $s1.id "DevQuest"
    New-Episode "DevQuest Ep2: Variables" $s1.id "DevQuest"
}

# Series 2
$s2 = New-Series "Code Masters" "Mastering the art of code" "https://picsum.photos/seed/codemasters/300/450"
if ($s2) {
    New-Episode "Code Masters Ep1: Patterns" $s2.id "Code Masters"
    New-Episode "Code Masters Ep2: Architecture" $s2.id "Code Masters"
}

# Series 3
$s3 = New-Series "Spring Boot Camp" "Learn Spring Boot" "https://picsum.photos/seed/springboot/300/450"
if ($s3) {
    New-Episode "Setup and Config" $s3.id "Spring Boot Camp"
    New-Episode "Dependency Injection" $s3.id "Spring Boot Camp"
}

# Series 4
$s4 = New-Series "React Revolution" "Modern UI development" "https://picsum.photos/seed/react/300/450"
if ($s4) {
    New-Episode "Components and Props" $s4.id "React Revolution"
    New-Episode "Hooks Deep Dive" $s4.id "React Revolution"
}

# Series 5
$s5 = New-Series "Data Science Saga" "Analyzing the world" "https://picsum.photos/seed/datascience/300/450"
if ($s5) {
    New-Episode "Pandas Basics" $s5.id "Data Science Saga"
    New-Episode "Visualization" $s5.id "Data Science Saga"
}

# Series 6-12 (for pagination)
6..15 | ForEach-Object {
    New-Series "Series Extra $_" "Description for extra series $_" "https://picsum.photos/seed/extra$_/300/450" | Out-Null
}

Write-Host "Done!"
