Pod::Spec.new do |s|
  s.name = 'BPenPlusSDK'
  s.version = '1.0.0'
  s.summary = 'BPen Plus SDK'
  s.description = 'Local XCFrameworks for the smart pen SDK.'
  s.homepage = 'https://example.com'
  s.license = { :type => 'Commercial', :text => 'Proprietary SDK' }
  s.author = { 'NEWYES' => 'support@example.com' }
  s.platform = :ios, '15.1'
  s.source = { :path => '.' }
  s.vendored_frameworks = 'BPenPlusSDK.xcframework', 'BPBleOTA.xcframework'
  s.requires_arc = true
end
