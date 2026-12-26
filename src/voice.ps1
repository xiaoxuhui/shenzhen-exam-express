$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Speech
$english=Get-Content -LiteralPath subjects/english.json -Encoding UTF8 -Raw | ConvertFrom-Json
$s=New-Object System.Speech.Synthesis.SpeechSynthesizer
$s.SelectVoiceByHints([System.Speech.Synthesis.VoiceGender]::Female, [System.Speech.Synthesis.VoiceAge]::Adult, 0, [Globalization.CultureInfo]'en-US')
Write-Output $s.Voice.Name
$s.Rate=-1
$format=New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(16000, [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen, [System.Speech.AudioFormat.AudioChannel]::Mono)
$i=0
try {
 foreach($q in $english.levels[0].qs){
  $i++
  $s.SetOutputToWaveFile((Join-Path (Get-Location) "src/en$i.wav"),$format)
  $s.Speak($q[4])
  $s.SetOutputToNull()
 }
} finally {$s.Dispose()}
