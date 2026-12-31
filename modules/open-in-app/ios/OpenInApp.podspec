Pod::Spec.new do |s|
  s.name           = 'OpenInApp'
  s.version        = '1.0.0'
  s.summary        = 'Opens a URL in the installed app that claims it'
  s.author         = 'STORIX'
  s.homepage       = 'https://storix.kr'
  s.license        = 'UNLICENSED'
  s.platforms      = { :ios => '15.1' }
  s.source         = { git: '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'

  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
  }

  s.source_files = '**/*.{h,m,swift}'
end
