ObjC.import('AppKit');
// place.js in out W H x y w h : 투명 캔버스(W×H)에 이미지를 (x,y,w,h)로 배치 (Figma CROP 재현)
function run(a){ var img=$.NSImage.alloc.initWithContentsOfFile($(a[0])); var r=img.representations.objectAtIndex(0); img.setSize($.NSMakeSize(r.pixelsWide,r.pixelsHigh));
 var W=+a[2],H=+a[3],x=+a[4],y=+a[5],w=+a[6],h=+a[7];
 var rep=$.NSBitmapImageRep.alloc.initWithBitmapDataPlanesPixelsWidePixelsHighBitsPerSampleSamplesPerPixelHasAlphaIsPlanarColorSpaceNameBytesPerRowBitsPerPixel(null,W,H,8,4,true,false,'NSDeviceRGBColorSpace',0,0);
 $.NSGraphicsContext.saveGraphicsState; var ctx=$.NSGraphicsContext.graphicsContextWithBitmapImageRep(rep); ctx.imageInterpolation=3; $.NSGraphicsContext.setCurrentContext(ctx);
 img.drawInRectFromRectOperationFraction($.NSMakeRect(x,H-y-h,w,h),$.NSZeroRect,2,1.0); $.NSGraphicsContext.restoreGraphicsState;
 return rep.representationUsingTypeProperties(4,$.NSDictionary.dictionary).writeToFileAtomically($(a[1]),true); }
