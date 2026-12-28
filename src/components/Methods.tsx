import {useState} from 'react'
import examples from '../examples.json'
const ids=['gradcam','gradcam++','saliency','lime','shap','sampled-shapley','swin-gradcam'] as const
const methods=[
 ['Grad-CAM','CNN','Highlights feature locations weighted by target gradients.','लक्ष्य ग्रेडिएंट से भारित CNN क्षेत्र।'],
 ['Grad-CAM++','CNN','Uses position-specific gradient weights. Compare its spread with Grad-CAM.','हर स्थान का भार अलग है। Grad-CAM से फैलाव की तुलना करें।'],
 ['Saliency','RGB','Shows positive input gradients. A strong response measures local sensitivity.','धनात्मक इनपुट ग्रेडिएंट स्थानीय संवेदनशीलता दिखाते हैं।'],
 ['LIME','256 masks','Fits a local approximation using masked regions. Boundaries depend on segmentation.','क्षेत्र छिपाकर स्थानीय मॉडल बनता है। सीमाएँ विभाजन पर निर्भर हैं।'],
 ['SHAP GradientExplainer','16 samples · batch 1','Signed expected gradients against zero in normalized RGB. Red supports the target and blue opposes it.','सामान्यीकृत RGB में शून्य संदर्भ। लाल लक्ष्य के पक्ष में और नीला विरोध में।'],
 ['Sampled Shapley','64 regions','A separate permutation estimator using eight region orders and a median RGB baseline.','आठ अलग क्रम और मध्यक RGB संदर्भ वाली स्वतंत्र विधि।'],
 ['Swin Grad-CAM','Swin-Tiny','Weights the final spatial normalization layer by gradients. Flat maps cannot localize a region.','अंतिम स्थानिक परत को ग्रेडिएंट से भार मिलता है। एकसमान मैप क्षेत्र नहीं बताता।']
]
export default function Methods({hi}:{hi:boolean}){
 const [target,select]=useState(0)
 const data=examples[target]
 return <><p>{hi?'एक ही मॉडल, पैच और लक्ष्य पर तुलना करें। मैप का मेल निदान सिद्ध नहीं करता।':'Compare the same checkpoint, patch and target. Spatial overlap describes agreement between explainers, not clinical correctness.'}</p>
 <div className="mt-5 rounded-xl bg-slate-100 p-4">
 <strong>{hi?'मूल शोध मॉडल · सहेजे गए उदाहरण':'Original Research Model · Saved examples'}</strong>
 <div className="my-3 flex flex-wrap gap-3">{examples.map((_,i)=><button key={i} aria-pressed={target===i} className={target===i?'rounded-lg bg-teal-800 px-4 py-2 font-bold text-white':'rounded-lg bg-white px-4 py-2 font-bold text-teal-900'} onClick={()=>select(i)}>{hi?'पैच':'Patch'} {i+1} · IDC{i?'+':'−'}</button>)}</div>
 <p>{hi?'अनंशांकित स्कोर':'Uncalibrated scores'} · IDC− {(100*data.scores[0]).toFixed(4)}% · IDC+ {(100*data.scores[1]).toFixed(4)}%</p>
 <p className="mt-2 text-sm">{hi?'लक्ष्य':'Target'} {target} · {hi?'50×50 ग्रिड पर धनात्मक चरम (x, y), ऊपर बाएँ से। हर विधि का पैमाना अलग है।':'Positive peak (x, y) from the top left of a 50×50 grid. Raw scales differ across methods. Ties show one representative location.'}</p></div>
 <div className="mt-5 divide-y divide-slate-200">{methods.map(([name,tag,en,hindi],i)=>{const m=data.maps[ids[i]];return <div key={name} className="grid gap-2 py-4 sm:grid-cols-3">
 <div><strong className="text-teal-800">0{i+1} · {name}</strong><div className="text-xs text-slate-500">{tag}</div></div>
 <div className="sm:col-span-2">{hi?hindi:en}<p className="mt-1 text-sm font-semibold text-teal-800">{m.low===m.high?(hi?'एकसमान मैप · कोई विशिष्ट क्षेत्र नहीं':'Flat map · no localized region'):m.xy?(hi?'चरम':'Peak')+' ('+m.xy.join(', ')+') · '+m.ties+(hi?' समान स्थान':' at maximum'):'—'} · {hi?'सीमा':'Range'} {m.low.toPrecision(4)} … {m.high.toPrecision(4)}</p></div></div>})}</div></>
}
