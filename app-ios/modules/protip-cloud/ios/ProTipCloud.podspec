Pod::Spec.new do |s|
  s.name           = 'ProTipCloud'
  s.version        = '1.0.0'
  s.summary        = 'Dated ProTip365 backups in the user\'s own iCloud'
  s.description    = s.summary
  s.license        = 'UNLICENSED'
  s.author         = 'DeFacto365'
  s.homepage       = 'https://www.protip365.com'
  s.platforms      = { :ios => '16.4' }
  s.swift_version  = '5.9'
  s.source         = { :path => '.' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'

  s.source_files = '**/*.{h,m,swift}'
  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
    'SWIFT_COMPILATION_MODE' => 'wholemodule'
  }
end
