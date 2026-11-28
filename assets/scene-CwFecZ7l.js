import{A as e,E as t,F as n,G as r,H as i,I as a,K as o,O as s,P as c,Q as l,R as u,S as d,T as f,V as p,W as m,Y as h,Z as g,_,a as v,at as y,b,c as x,d as S,et as ee,g as C,h as te,it as w,j as ne,k as re,m as ie,n as ae,nt as T,o as oe,p as se,q as ce,r as le,rt as E,s as ue,t as de,u as D,w as fe,y as O}from"./RoomEnvironment-RxNrm0Zs.js";import{t as pe}from"./index-UKGinQEl.js";var k={name:`CopyShader`,uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`},A=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error(`THREE.Pass: .render() must be implemented in derived pass.`)}dispose(){}},j=new e(-1,1,1,-1,0,1),M=new class extends ue{constructor(){super(),this.setAttribute(`position`,new C([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute(`uv`,new C([0,2,0,0,2,0],2))}},N=class{constructor(e){this._mesh=new f(M,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,j)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}},P=class extends A{constructor(e,t=`tDiffuse`){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof r?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=T.clone(e.uniforms),this.material=new r({name:e.name===void 0?`unspecified`:e.name,defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new N(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},F=class extends A{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let r=e.getContext(),i=e.state;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),i.buffers.stencil.setFunc(r.ALWAYS,a,0xffffffff),i.buffers.stencil.setClear(o),i.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(r.EQUAL,1,0xffffffff),i.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),i.buffers.stencil.setLocked(!0)}},I=class extends A{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}},me=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new E);this._width=n.width,this._height=n.height,t=new y(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:b}),t.texture.name=`EffectComposer.rt1`}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name=`EffectComposer.rt2`,this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new P(k),this.copyPass.material.blending=0,this.timer=new ee}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let t=0,r=this.passes.length;t<r;t++){let r=this.passes[t];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(t),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),r.needsSwap){if(n){let t=this.renderer.getContext(),n=this.renderer.state.buffers.stencil;n.setFunc(t.NOTEQUAL,1,0xffffffff),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),n.setFunc(t.EQUAL,1,0xffffffff)}this.swapBuffers()}F!==void 0&&(r instanceof F?n=!0:r instanceof I&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new E);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(n,r),this.renderTarget2.setSize(n,r);for(let e=0;e<this.passes.length;e++)this.passes[e].setSize(n,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}},he=class extends A{constructor(e,t,n=null,r=null,i=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=r,this.clearAlpha=i,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new D}render(e,t,n){let r=e.autoClear;e.autoClear=!1;let i,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(i=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==1&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(i),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=r}},L={name:`LuminosityHighPassShader`,uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new D(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`},ge=class e extends A{constructor(e,n=1,i,a){super(),this.strength=n,this.radius=i,this.threshold=a,this.resolution=e===void 0?new E(256,256):new E(e.x,e.y),this.clearColor=new D(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let o=Math.round(this.resolution.x/2),s=Math.round(this.resolution.y/2);this.renderTargetBright=new y(o,s,{type:b,depthBuffer:!1}),this.renderTargetBright.texture.name=`UnrealBloomPass.bright`,this.renderTargetBright.texture.generateMipmaps=!1;for(let e=0;e<this.nMips;e++){let t=new y(o,s,{type:b,depthBuffer:!1});t.texture.name=`UnrealBloomPass.h`+e,t.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(t);let n=new y(o,s,{type:b,depthBuffer:!1});n.texture.name=`UnrealBloomPass.v`+e,n.texture.generateMipmaps=!1,this.renderTargetsVertical.push(n),o=Math.round(o/2),s=Math.round(s/2)}let c=L;this.highPassUniforms=T.clone(c.uniforms),this.highPassUniforms.luminosityThreshold.value=a,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new r({uniforms:this.highPassUniforms,vertexShader:c.vertexShader,fragmentShader:c.fragmentShader}),this.separableBlurMaterials=[];let l=[6,10,14,18,22];o=Math.round(this.resolution.x/2),s=Math.round(this.resolution.y/2);for(let e=0;e<this.nMips;e++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(l[e])),this.separableBlurMaterials[e].uniforms.invSize.value=new E(1/o,1/s),o=Math.round(o/2),s=Math.round(s/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=n,this.compositeMaterial.uniforms.bloomRadius.value=.1;let u=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=u,this.bloomTintColors=[new w(1,1,1),new w(1,1,1),new w(1,1,1),new w(1,1,1),new w(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=T.clone(k.uniforms),this.blendMaterial=new r({uniforms:this.copyUniforms,vertexShader:k.vertexShader,fragmentShader:k.fragmentShader,premultipliedAlpha:!0,blending:2,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new D,this._oldClearAlpha=1,this._basic=new t,this._fsQuad=new N(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let n=Math.round(e/2),r=Math.round(t/2);this.renderTargetBright.setSize(n,r);for(let e=0;e<this.nMips;e++)this.renderTargetsHorizontal[e].setSize(n,r),this.renderTargetsVertical[e].setSize(n,r),this.separableBlurMaterials[e].uniforms.invSize.value=new E(1/n,1/r),n=Math.round(n/2),r=Math.round(r/2)}render(t,n,r,i,a){t.getClearColor(this._oldClearColor),this._oldClearAlpha=t.getClearAlpha();let o=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),a&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=r.texture,t.setRenderTarget(null),t.clear(),this._fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=r.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this._fsQuad.render(t);let s=this.renderTargetBright;for(let n=0;n<this.nMips;n++)this._fsQuad.material=this.separableBlurMaterials[n],this.separableBlurMaterials[n].uniforms.colorTexture.value=s.texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[n]),t.clear(),this._fsQuad.render(t),this.separableBlurMaterials[n].uniforms.colorTexture.value=this.renderTargetsHorizontal[n].texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[n]),t.clear(),this._fsQuad.render(t),s=this.renderTargetsVertical[n];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this._fsQuad.render(t),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,a&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(r),this._fsQuad.render(t)),t.setClearColor(this._oldClearColor,this._oldClearAlpha),t.autoClear=o}_getSeparableBlurMaterial(e){let t=[],n=e/3;for(let r=0;r<e;r++)t.push(.39894*Math.exp(-.5*r*r/(n*n))/n);let i=[],a=[];for(let n=1;n<e;n+=2){let r=t[n],o=n+1<e?t[n+1]:0,s=r+o;i.push((n*r+(n+1)*o)/s),a.push(s)}return new r({defines:{KERNEL_PAIRS:i.length},uniforms:{colorTexture:{value:null},invSize:{value:new E(.5,.5)},direction:{value:new E(.5,.5)},centerWeight:{value:t[0]},gaussianOffsets:{value:i},gaussianWeights:{value:a}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float centerWeight;
				uniform float gaussianOffsets[KERNEL_PAIRS];
				uniform float gaussianWeights[KERNEL_PAIRS];

				void main() {

					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;

					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {

						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(e){return new r({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}};ge.BlurDirectionX=new E(1,0),ge.BlurDirectionY=new E(0,1);var R={name:`OutputShader`,uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`},_e=class extends A{constructor(){super(),this.isOutputPass=!0,this.uniforms=T.clone(R.uniforms),this.material=new u({name:R.name,uniforms:this.uniforms,vertexShader:R.vertexShader,fragmentShader:R.fragmentShader}),this._fsQuad=new N(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},S.getTransfer(this._outputColorSpace)===`srgb`&&(this.material.defines.SRGB_TRANSFER=``),this._toneMapping===1?this.material.defines.LINEAR_TONE_MAPPING=``:this._toneMapping===2?this.material.defines.REINHARD_TONE_MAPPING=``:this._toneMapping===3?this.material.defines.CINEON_TONE_MAPPING=``:this._toneMapping===4?this.material.defines.ACES_FILMIC_TONE_MAPPING=``:this._toneMapping===6?this.material.defines.AGX_TONE_MAPPING=``:this._toneMapping===7?this.material.defines.NEUTRAL_TONE_MAPPING=``:this._toneMapping===5&&(this.material.defines.CUSTOM_TONE_MAPPING=``),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},z=4.6,B=2.3,ve=.09,V=2048,H=1024,U=`"JetBrains Mono Variable", ui-monospace, Menlo, monospace`,W=0xe9a23b,G=5822184,ye=461068,K={x:.55,z:0,s:.72},q={x:-1.45,z:0,w:1.3,d:1.5},J=19,Y=e=>-1.8+e*.2,X=1.02,Z={hero:{x:.45,y:.12,z:-.7,tilt:.92,spin:-.62,yaw:-.22,explode:0,rings:0,dim:0},about:{x:-.5,y:0,z:2.6,tilt:1.12,spin:.75,yaw:.32,explode:0,rings:0,dim:.12},projects:{x:0,y:.62,z:-9,tilt:1.3,spin:2.2,yaw:0,explode:0,rings:0,dim:.72},skills:{x:.47,y:-.02,z:-1.4,tilt:.5,spin:3.75,yaw:-.25,explode:1,rings:0,dim:.1},training:{x:-.5,y:0,z:.4,tilt:.16,spin:4.9,yaw:.38,explode:.22,rings:0,dim:.14},resume:{x:0,y:.55,z:-8,tilt:1.25,spin:5.7,yaw:0,explode:0,rings:0,dim:.7},contact:{x:0,y:0,z:-20,tilt:1.5708,spin:6.2832,yaw:0,explode:0,rings:1,dim:.62}},be=[`x`,`y`,`z`,`tilt`,`spin`,`yaw`,`explode`,`rings`,`dim`],Q=(e,t,n)=>Math.min(n,Math.max(t,e)),$=(e,t,n)=>e+(t-e)*n,xe=e=>e<.5?4*e*e*e:1-(-2*e+2)**3/2;function Se(e){let t=e;return()=>{t|=0,t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function Ce(){let e=[],t=[],n=K.s/2,r=.035,i=e=>K.x-.28+e*.08,a=(e,t,i,a)=>{let o=t*.94,s=t*(.8-i*.05),c=t*(n+.03),l=Math.sign(a-e)||1;return[[e,o],[e,s+t*r],[e+l*r,s],[a-l*r,s],[a,s-t*r],[a,c]]};for(let n of[-1,1]){[9,8,7,6].forEach((t,r)=>e.push(a(Y(t),n,r,i(3-r)))),[14,15,16,17].forEach((t,r)=>e.push(a(Y(t),n,r,i(4+r))));for(let e=0;e<=4;e++)t.push([[Y(e),n*.94],[Y(e),n*.77]]);for(let e of[5,10,11,12,13,18]){let r=.1+e*7%3*.05;t.push([[Y(e),n*.94],[Y(e),n*(.94-r)]])}}for(let t=0;t<6;t++){let r=-.2+t*.08,i=r*2.4,a=Math.abs(i-r);e.push([[q.x+q.w/2-.02,i],[-.5,i],[-.5+a,r],[K.x-n-.03,r]])}for(let t of[-1,1])e.push([[K.x+n+.03,t*.04],[1.25,t*.04],[1.33,t*.12],[1.98,t*.12]]);return{routes:e,stubs:t}}function we(e,t,n){let r=V/z,a=e=>(e/z+.5)*V,o=e=>(e/B+.5)*H,s=document.createElement(`canvas`),c=document.createElement(`canvas`);s.width=c.width=V,s.height=c.height=H;let l=s.getContext(`2d`),u=c.getContext(`2d`),d=Se(7);l.fillStyle=`#0a0e12`,l.fillRect(0,0,V,H),u.fillStyle=`#000`,u.fillRect(0,0,V,H),l.strokeStyle=`rgba(120,170,180,0.035)`,l.lineWidth=1;for(let e=-1024;e<V;e+=14)l.beginPath(),l.moveTo(e,0),l.lineTo(e+H,H),l.stroke();let f=(e,t)=>{e.beginPath(),t.forEach(([t,n],r)=>r?e.lineTo(a(t),o(n)):e.moveTo(a(t),o(n))),e.stroke()};l.lineCap=l.lineJoin=`round`,u.lineCap=u.lineJoin=`round`,l.strokeStyle=`#1b2a30`,l.lineWidth=.022*r,[...e,...t].forEach(e=>f(l,e)),l.strokeStyle=`#243840`,l.lineWidth=.008*r,[...e,...t].forEach(e=>f(l,e)),u.strokeStyle=`rgba(233,162,59,0.9)`,u.lineWidth=.012*r,u.shadowColor=`rgba(233,162,59,0.9)`,u.shadowBlur=10,e.forEach((e,t)=>{u.strokeStyle=t%3==2?`rgba(88,214,232,0.9)`:`rgba(233,162,59,0.9)`,u.shadowColor=u.strokeStyle,f(u,e)});let p=(e,t,n,r=!0)=>{let i=l.createRadialGradient(a(e)-n*.3,o(t)-n*.3,0,a(e),o(t),n);i.addColorStop(0,`#f6dc9a`),i.addColorStop(1,`#b98a3c`),l.fillStyle=i,l.beginPath(),l.arc(a(e),o(t),n,0,Math.PI*2),l.fill(),r&&(l.fillStyle=`#05070a`,l.beginPath(),l.arc(a(e),o(t),n*.45,0,Math.PI*2),l.fill())},m=(e,t,n,i)=>{l.fillStyle=`#c99b4a`,l.fillRect(a(e)-n*r/2,o(t)-i*r/2,n*r,i*r)};for(let e of[-1,1])for(let t=0;t<J;t++)t===0&&m(Y(t),e*X,.13,.13),p(Y(t),e*X,.062*r);t.forEach(e=>{let[t,n]=e[1];Math.abs(n)<.9&&Math.abs(n)!==.77&&p(t,n,.03*r)});for(let e=0;e<46;e++){let e=$(-.7,2,d()),t=$(-.62,.62,d());Math.abs(e-K.x)<.55&&Math.abs(t)<.55||p(e,t,.02*r)}for(let e of[-1,1])for(let t of[-1,1])p(e*2.12,t*.97,.085*r);let h=K.s/2;for(let e=0;e<8;e++){let t=-.28+e*.08;m(K.x+t,-h-.03,.04,.1),m(K.x+t,h+.03,.04,.1),m(K.x-h-.03,t,.1,.04),m(K.x+h+.03,t,.1,.04)}for(let e=0;e<12;e++){let t=q.x-.52+e*.1;m(t,-.77,.055,.1),m(t,.77,.055,.1)}n.forEach(e=>{let t=e.rot?0:.062,n=e.rot?.062:0;m(e.x-t,e.z-n,.05,.05),m(e.x+t,e.z+n,.05,.05)});let g=`rgba(214,224,228,0.82)`;l.strokeStyle=g,l.fillStyle=g,l.lineWidth=2,l.strokeRect(a(K.x-h-.1),o(-h-.1),(K.s+.2)*r,(K.s+.2)*r),l.beginPath(),l.arc(a(K.x-h-.14),o(-h-.14),5,0,Math.PI*2),l.fill(),l.strokeRect(a(q.x-q.w/2-.03),o(-q.d/2-.09),(q.w+.06)*r,(q.d+.18)*r),l.textBaseline=`middle`,l.textAlign=`center`,l.font=`600 13px ${U}`;let _=[`3V3`,`EN`,`VP`,`VN`,`D34`,`D35`,`D32`,`D33`,`D25`,`D26`,`D27`,`D14`,`D12`,`D13`,`GND`,`VIN`,`TX`,`RX`,`5V`];for(let e=0;e<J;e++)for(let t of[-1,1])l.save(),l.translate(a(Y(e))+20,o(t*.86)),l.rotate(-Math.PI/2),l.fillStyle=`rgba(214,224,228,0.55)`,l.fillText(t<0?_[e]:_[18-e],0,0),l.restore();l.fillStyle=g,l.textAlign=`left`,l.font=`700 30px ${U}`,l.fillText(`SK // ECE CORE`,a(1.2),o(.5)),l.font=`500 15px ${U}`,l.fillStyle=`rgba(214,224,228,0.6)`,l.fillText(`REV 4 · GNDEC LUDHIANA · 2026`,a(1.2),o(.585)),l.fillText(`USB`,a(1.78),o(-.34)),l.fillText(`BOOT`,a(1.62),o(-.56)),l.fillText(`PWR`,a(1.03),o(-.52));let v=new x(s);v.colorSpace=i,v.anisotropy=8;let y=new x(c);return y.colorSpace=i,y.anisotropy=8,{map:v,emissiveMap:y}}function Te(e,{bg:t,fg:n,size:r=256,font:a=26,dot:o=!1}){let s=document.createElement(`canvas`);s.width=s.height=r;let c=s.getContext(`2d`);c.fillStyle=t,c.fillRect(0,0,r,r),c.fillStyle=n,c.textAlign=`center`,c.textBaseline=`middle`,e.forEach((t,n)=>{c.font=`${n===0?700:500} ${n===0?a:a*.62}px ${U}`,c.fillText(t,r/2,r/2+(n-(e.length-1)/2)*a*1.15)}),o&&(c.beginPath(),c.arc(r*.13,r*.13,r*.035,0,Math.PI*2),c.fill());let l=new x(s);return l.colorSpace=i,l.anisotropy=8,l}function Ee(e,t){let n=document.createElement(`canvas`);n.width=n.height=128;let r=n.getContext(`2d`),a=r.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,e),a.addColorStop(1,t),r.fillStyle=a,r.fillRect(0,0,128,128);let o=new x(n);return o.colorSpace=i,o}function De(e,t,n){let r=new o,i=-e/2,a=-t/2;return r.moveTo(i+n,a),r.lineTo(i+e-n,a),r.quadraticCurveTo(i+e,a,i+e,a+n),r.lineTo(i+e,a+t-n),r.quadraticCurveTo(i+e,a+t,i+e-n,a+t),r.lineTo(i+n,a+t),r.quadraticCurveTo(i,a+t,i,a+t-n),r.lineTo(i,a+n),r.quadraticCurveTo(i,a,i+n,a),r}function Oe(){let e=Se(21),t=[[K.x,0,.6,.6],[1.5,-.5,.2,.2],[1.5,.3,.22,.16],[1.6,.52,.5,.14],[2,0,.35,.35],[1.78,-.72,.2,.16],[1.05,-.62,.22,.12],[0,0,.75,.3],[1.3,0,.45,.2],[K.x,.62,.3,.12]],n=[],r=0;for(;n.length<26&&r++<900;){let r=Math.round($(-.62,1.9,e())/.06)*.06,i=Math.round($(-.62,.66,e())/.06)*.06,a=t.some(([e,t,n,a])=>Math.abs(r-e)<n&&Math.abs(i-t)<a),o=n.some(e=>Math.abs(e.x-r)<.24&&Math.abs(e.z-i)<.16);a||o||n.push({x:r,z:i,rot:e()>.6,cap:e()>.45})}return n}function ke(){let e=new O,n={headers:new O,parts:new O,shield:new O};e.add(n.headers,n.parts,n.shield);let{routes:r,stubs:i}=Ce(),a=Oe(),o=we(r,i,a),c=new re,l=new s({color:0xd9a85a,metalness:1,roughness:.28}),u=new s({color:0x98a1a9,metalness:1,roughness:.44}),m=new s({color:789776,metalness:.2,roughness:.55}),g=new s({color:658189,metalness:0,roughness:.75}),_=new s({color:1119770,metalness:.1,roughness:.6}),y=De(z,B,.14),b=new te(y,{depth:ve,bevelEnabled:!1,curveSegments:8});b.rotateX(-Math.PI/2),b.translate(0,-.045,0);let x=new s({color:9206341,metalness:.4,roughness:.5});e.add(new f(b,[_,x]));let S=new ce(y,8),ee=S.attributes.uv,C=S.attributes.position;for(let e=0;e<ee.count;e++)ee.setXY(e,C.getX(e)/z+.5,C.getY(e)/B+.5);S.rotateX(-Math.PI/2);let ne=new s({map:o.map,emissiveMap:o.emissiveMap,emissive:0xffffff,emissiveIntensity:.5,metalness:.45,roughness:.42}),ie=new f(S,ne);ie.position.y=.0465,e.add(ie);let ae=new v(.045,.52,.045),T=new d(ae,l,38),oe=0;for(let e of[-1,1]){for(let t=0;t<J;t++)c.position.set(Y(t),-.17,e*X),c.rotation.set(0,0,0),c.scale.set(1,1,1),c.updateMatrix(),T.setMatrixAt(oe++,c.matrix);let t=new f(new v(J*.2,.13,.13),g);t.position.set(0,-.11,e*X),n.headers.add(t)}n.headers.add(T);let le=K.s/2,E=new s({map:Te([`SK32-D0WD`,`ECE CORE · 2026`,`GNDEC  A1`],{bg:`#0d0e11`,fg:`#8e959b`,dot:!0}),metalness:.25,roughness:.5}),ue=new f(new v(K.s,.09,K.s),[m,m,E,m,m,m]);ue.position.set(K.x,.1,K.z),n.parts.add(ue);let de=new v(.035,.03,.11),fe=new d(de,u,32);oe=0;for(let e=0;e<8;e++){let t=-.28+e*.08,n=[[K.x+t,-le-.03,0],[K.x+t,le+.03,0],[K.x-le-.03,t,Math.PI/2],[K.x+le+.03,t,Math.PI/2]];for(let[e,t,r]of n)c.position.set(e,.065,t),c.rotation.set(0,r,0),c.updateMatrix(),fe.setMatrixAt(oe++,c.matrix)}n.parts.add(fe);let pe=new f(new v(q.w,.05,q.d),_);pe.position.set(q.x,.075,0),n.parts.add(pe);let k=new O;for(let e=0;e<7;e++){let t=new f(new v(.2,.006,.03),l);if(t.position.set(q.x-.5,.10300000000000001,-.54+e*.18),k.add(t),e<6){let t=new f(new v(.03,.006,.18),l);t.position.set(q.x-.5+(e%2?-.085:.085),.10300000000000001,-.45+e*.18),k.add(t)}}n.parts.add(k);let A=new s({map:Te([`ESP32-WROOM-32`,`WiFi · BLE 4.2`,`FCC ID: SK-ECE-26`],{bg:`#99a1a8`,fg:`#4a535b`,font:24}),metalness:1,roughness:.5}),j=new f(new v(.92,.17,1.24),[u,u,A,u,u,u]);j.position.set(q.x+.14,.185,0),n.shield.add(j);let M=new f(new v(.44,.16,.5),u);M.position.set(2.12,.125,0);let N=new f(new v(.02,.07,.36),g);N.position.set(2.345,.125,0),n.parts.add(M,N);for(let e of[-.58,-.3]){let t=new f(new se(.105,.105,.26,28),u);t.position.set(1.5,.175,e);let r=new f(new v(.24,.03,.24),g);r.position.set(1.5,.06,e),n.parts.add(t,r)}let P=new f(new v(.26,.07,.15),m);P.position.set(1.5,.08,.3);let F=new f(new v(.34,.08,.13),u);F.position.set(K.x,.08499999999999999,.62),n.parts.add(P,F);for(let e of[-.72,.74]){let t=new f(new v(.2,.08,.2),u);t.position.set(1.78,.08499999999999999,e);let r=new f(new se(.055,.055,.05,20),g);r.position.set(1.78,.14500000000000002,e),n.parts.add(t,r)}let I=[W,G,7268256].map((e,t)=>{let r=new s({color:1118481,emissive:e,emissiveIntensity:3}),i=new f(new v(.075,.04,.045),r);return i.position.set(.95+t*.13,.065,-.62),n.parts.add(i),r}),me=new v(.11,.05,.06),he=a.filter(e=>e.cap),L=a.filter(e=>!e.cap),ge=new s({color:0xa88a5e,metalness:.1,roughness:.6});for(let[e,t]of[[he,ge],[L,m]]){let r=new d(me,t,e.length);e.forEach((e,t)=>{c.position.set(e.x,.07,e.z),c.rotation.set(0,e.rot?Math.PI/2:0,0),c.updateMatrix(),r.setMatrixAt(t,c.matrix)}),n.parts.add(r)}let R=r.map(e=>{let t=e.map(([e,t])=>new w(e,.056999999999999995,t)),n=[0];for(let e=1;e<t.length;e++)n.push(n[e-1]+t[e].distanceTo(t[e-1]));return{pts:t,lens:n,total:n[n.length-1]}}),_e=new t({toneMapped:!1}),V=new d(new h(.017,10,10),_e,20),H=Se(3),U=new D(W).multiplyScalar(3.2),ye=new D(G).multiplyScalar(3.2),Z=[];for(let e=0;e<20;e++){let t=Math.floor(H()*R.length);Z.push({path:t,t:H(),speed:.35+H()*.5,dir:H()>.5?1:-1}),V.setColorAt(e,t%3==2?ye:U)}V.instanceColor.needsUpdate=!0,V.frustumCulled=!1,e.add(V);let be=new w;function Q(e,t){for(let n=0;n<20;n++){let r=Z[n],i=R[r.path];r.t+=e*r.speed/i.total,r.t>1&&(r.t=0,r.path=Math.floor(Math.random()*R.length),r.dir=Math.random()>.5?1:-1,V.setColorAt(n,r.path%3==2?ye:U),V.instanceColor.needsUpdate=!0);let a=R[r.path],o=(r.dir>0?r.t:1-r.t)*a.total,s=1;for(;s<a.lens.length-1&&a.lens[s]<o;)s++;let l=(o-a.lens[s-1])/(a.lens[s]-a.lens[s-1]||1);be.lerpVectors(a.pts[s-1],a.pts[s],l);let u=Math.sin(Math.PI*r.t)*t;c.position.copy(be),c.rotation.set(0,0,0),c.scale.setScalar(Math.max(.001,u)),c.updateMatrix(),V.setMatrixAt(n,c.matrix)}V.instanceMatrix.needsUpdate=!0}let $=[],xe=new p(1.485,1.5,96);xe.rotateX(-Math.PI/2);for(let n=0;n<4;n++){let r=new t({color:new D(n%2?W:G).multiplyScalar(1.6),transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1,fog:!1}),i=new f(xe,r);i.visible=!1,e.add(i),$.push(i)}return{board:e,layers:n,topMat:ne,leds:I,updatePulses:Q,rings:$}}function Ae(e,{reducedMotion:t=!1}={}){let r=matchMedia(`(pointer: coarse)`).matches||(navigator.hardwareConcurrency||8)<=4,i=new le({canvas:e,antialias:r,powerPreference:`high-performance`});i.toneMapping=4,i.toneMappingExposure=1.15,i.setClearColor(ye,1);let o=new m;o.background=new D(ye),o.fog=new _(ye,14,30);let s=new ae(i);o.environment=s.fromScene(new de,.04).texture,o.environmentIntensity=.6,s.dispose();let u=new ne(35,1,.1,60);u.position.set(0,0,10);let d=new ie(0xfff1dc,1.7);d.position.set(4,6,6);let f=new c(G,42,30);f.position.set(-7,2,-3);let p=new c(W,34,30);p.position.set(6,-3,2),o.add(d,f,p);let h=new O,v=ke();h.add(v.board),o.add(h);let x=(e,t,n)=>{let r=new D(e),i=new g(new l({map:Ee(`rgba(${r.r*255|0},${r.g*255|0},${r.b*255|0},1)`,`rgba(0,0,0,0)`),blending:2,transparent:!0,opacity:n,depthWrite:!1,fog:!1}));return i.scale.setScalar(t),o.add(i),i},S=x(W,13,.11),ee=x(G,16,.09),C=r?380:800,te=new ue,w=new Float32Array(C*3),re=new Float32Array(C*3),T=Se(11),se=new D(W),ce=new D(G),k=new D(0xaab4bd);for(let e=0;e<C;e++){w[e*3]=$(-15,15,T()),w[e*3+1]=$(-9,9,T()),w[e*3+2]=$(-16,5,T());let t=T(),n=t>.82?se:t>.68?ce:k;re.set([n.r,n.g,n.b],e*3)}te.setAttribute(`position`,new oe(w,3)),te.setAttribute(`color`,new oe(re,3));let A=new n(te,new a({size:.055,map:Ee(`rgba(255,255,255,1)`,`rgba(255,255,255,0)`),vertexColors:!0,transparent:!0,opacity:.55,depthWrite:!1,blending:2}));o.add(A);let j=null,M=null;r||(j=new me(i,new y(1,1,{type:b,samples:4})),j.addPass(new he(o,u)),M=new ge(new E(1,1),.42,.6,1.5),j.addPass(M),j.addPass(new _e));let N={intro:1},P={...Z.hero},F={...Z.hero},I={x:0,y:0,sx:0,sy:0},L={active:!1,lx:0,ly:0,spin:0,tilt:0,vs:0,vt:0},R=[],z=1,B=1,ve=1,V=1,H=!1,U=!1,K=0,q=performance.now(),J=-1,Y=r?[1.5,1.1,.85]:[1.5,1.25,1,.85],X=0,Ce=pe(()=>{if(X>=Y.length-1)return!1;X++,we()});function we(){let e=Math.min(window.devicePixelRatio||1,Y[X]);i.setPixelRatio(e),i.setSize(z,B,!1),j&&(j.setPixelRatio(e),j.setSize(z,B),M.enabled=X<Y.length-1)}function Te(){R=[...document.querySelectorAll(`[data-scene]`)].map(e=>({key:e.dataset.scene,top:e.getBoundingClientRect().top+window.scrollY}))}function De(){z=window.innerWidth,B=window.innerHeight,H=z<900,we(),u.aspect=z/B,u.updateProjectionMatrix(),ve=Math.tan(fe.degToRad(u.fov/2))*u.position.z,V=ve*Math.min(u.aspect,2),Te()}function Oe(e){if(!R.length)return;let t=0;for(let n=1;n<R.length;n++){let r=Q((e-(R[n].top-B))/(B*.85),0,1);r>0&&(t=n-1+xe(r))}let n=Math.floor(t),r=Math.min(R.length-1,n+1),i=t-n,a=Z[R[n].key]||Z.hero,o=Z[R[r].key]||a;for(let e of be)F[e]=$(a[e],o[e],i);if(H){let e=z>B*1.2;F.x=e?$(.5,0,Q(t,0,1)):0,F.y=e?0:$(.42,.1,Q(t,0,1)),F.z=Math.min(F.z,0)-3.2,F.dim=Math.max(F.dim,$(.3,.72,Q(t,0,1)))}}function Ae(e){K=requestAnimationFrame(Ae);let n=(e-q)/1e3,r=Math.min(.05,n);q=e;let a=e/1e3,s=+!t;Ce.tick(n),Oe(window.scrollY);let c=1-Math.exp(-r*(t?30:4.2));for(let e of be)P[e]=$(P[e],F[e],c);I.sx=$(I.sx,I.x,1-Math.exp(-r*3)),I.sy=$(I.sy,I.y,1-Math.exp(-r*3)),L.active||(L.spin+=L.vs,L.vs*=.94,L.tilt=$(L.tilt,0,1-Math.exp(-r*2.5)));let l=N.intro,d=Q(P.explode+l*.9,0,1.4);h.position.set(P.x*V,P.y*ve+Math.sin(a*.7)*.07*s,P.z-l*5),h.rotation.y=P.yaw+I.sx*.16*s,h.rotation.x=I.sy*.1*s,h.scale.setScalar((H?.82:1)*(1-l*.2)),v.board.rotation.x=P.tilt+L.tilt+Math.sin(a*.5)*.035*s,v.board.rotation.y=P.spin+L.spin+l*2.4+Math.sin(a*.33)*.14*s,v.layers.headers.position.y=-.5*d,v.layers.parts.position.y=.62*d,v.layers.shield.position.y=1.25*d,v.topMat.emissiveIntensity=.42+Math.sin(a*1.6)*.14*s,v.leds[0].emissiveIntensity=3.2,v.leds[1].emissiveIntensity=1.2+(Math.sin(a*5)>.2?2.6:0)*s,v.leds[2].emissiveIntensity=2+Math.sin(a*2.2)*1.2*s,v.updatePulses(r*(s||1e-4),1-Q(l*2,0,1));let f=Math.max(.001,1-P.rings);for(let e of v.board.children)v.rings.includes(e)||e.scale.setScalar(f);v.rings.forEach((e,t)=>{let n=(a*.22+t/v.rings.length)%1;e.visible=P.rings>.01,e.scale.setScalar(1+n*3.2),e.material.opacity=P.rings*Math.sin(Math.PI*n)*.32}),S.position.set(h.position.x+1.6,h.position.y-.8,h.position.z-4),ee.position.set(h.position.x-2.2,h.position.y+1.1,h.position.z-5),A.rotation.y=a*.012*s+I.sx*.03,A.position.y=window.scrollY*6e-4,u.position.x=I.sx*.25*s,u.position.y=-I.sy*.15*s,u.lookAt(0,0,0);let p=Math.round(P.dim*100)/100;p!==J&&(document.documentElement.style.setProperty(`--dim`,p),J=p),j?j.render(r):i.render(o,u)}let je=e=>{if(I.x=e.clientX/z*2-1,I.y=e.clientY/B*2-1,L.active){let t=e.clientX-L.lx,n=e.clientY-L.ly;L.lx=e.clientX,L.ly=e.clientY,L.vs=t*.006,L.spin+=L.vs,L.tilt=Q(L.tilt+n*.004,-.7,.7)}},Me=e=>{e.pointerType===`mouse`&&e.button===0&&e.target.closest?.(`#hero`)&&!e.target.closest(`a, button, input, textarea`)&&(L.active=!0,L.lx=e.clientX,L.ly=e.clientY,L.vs=0,document.body.classList.add(`is-dragging`))},Ne=()=>{L.active=!1,document.body.classList.remove(`is-dragging`)},Pe=()=>document.hidden?Ie():Fe();function Fe(){U||(U=!0,Ce.rest(.8),q=performance.now(),K=requestAnimationFrame(Ae))}function Ie(){U=!1,cancelAnimationFrame(K)}window.addEventListener(`resize`,De),window.addEventListener(`pointermove`,je,{passive:!0}),window.addEventListener(`pointerdown`,Me),window.addEventListener(`pointerup`,Ne),window.addEventListener(`pointercancel`,Ne),document.addEventListener(`visibilitychange`,Pe),new ResizeObserver(Te).observe(document.body),De(),Oe(window.scrollY),Object.assign(P,F);function Le(t=40){let n=i.getContext(),r=performance.now();for(let e=0;e<t;e++)j?j.render(.016):i.render(o,u),n.finish();return{ms:(performance.now()-r)/t,px:`${e.width}x${e.height}`,tier:X,calls:i.info.render.calls}}return{state:N,start:Fe,stop:Ie,measure:Te,bench:Le}}export{Ae as createScene};