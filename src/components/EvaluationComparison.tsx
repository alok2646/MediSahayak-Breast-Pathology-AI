import {useState} from 'react'
import audit from '../evaluationAudit.json'
import saved from '../evidence.json'

type LiveReport = {
  available: boolean
  model_version?: string
  sample_count?: number
  metrics?: typeof saved.scores & {confusion_matrix:number[][], specificity:number}
}
type Props = {hi:boolean, active?:string, live?:LiveReport|null}
const count=(n:number)=>n.toLocaleString('en-US')
const percent=(n:number)=>(n*100).toFixed(2)+'%'

export default function EvaluationComparison({hi,live,active}:Props){
  const [rates,setRates]=useState(false)
  const t=(en:string,hindi:string)=>hi?hindi:en
  const {original,integration,lineage}=audit
  const {counts}=integration
  const data=live?.available?live.metrics:undefined
  const isOriginal=active===original.version
  const snapshot=isOriginal?original:saved
  const verified=integration.version===saved.version && (!data||(
    live?.model_version===snapshot.version && live?.sample_count===(isOriginal?original.count:counts.eligible) &&
    JSON.stringify(data.confusion_matrix)===JSON.stringify(snapshot.matrix) &&
    (Object.keys(saved.scores) as (keyof typeof saved.scores)[]).every(k=>Math.abs(snapshot.scores[k]-data[k])<1e-10)
  ))
  const groups=[
    {title:t('Original Research Model Evaluation','मूल शोध मॉडल का मूल्यांकन'),meta:original,
     scores:original.scores,matrix:original.matrix,
     source:'hybrid_test_metrics.csv · all_xai_predictions.csv',
     method:t('Archived checkpoint. The split kept patient groups separate. All test images were included, with no native-size filter.',
              'मूल शोध चेकपॉइंट। रोगी समूह के अनुसार विभाजन। मूल आकार की छँटाई के बिना सभी परीक्षण चित्र शामिल हैं।'),
     note:t('Test groups also in training','प्रशिक्षण में भी मौजूद परीक्षण समूह')+' · '+lineage.original.testInTrain+' / '+lineage.original.test},
    {title:t('MediSahayak Integration Evaluation','मेडीसहायक एकीकरण मूल्यांकन'),meta:integration,
     scores:saved.scores,matrix:saved.matrix,
     source:'evaluation_report.json',
     method:t('Local checkpoint. Independent rerun on a patch split with patient overlap. Only original 50×50 PNGs were scored.',
              'स्थानीय चेकपॉइंट। स्वतंत्र पुनर्मूल्यांकन में प्रशिक्षण और परीक्षण के रोगी समूह साझा हैं। केवल मूल 50×50 PNG का मूल्यांकन हुआ।'),
     note:t('Test groups also in training','प्रशिक्षण में भी मौजूद परीक्षण समूह')+' · '+lineage.integration.testInTrain+' / '+lineage.integration.test}
  ]
  return <div className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="max-w-2xl text-sm">{t('Same architecture, different trained weights and test populations. Both results measure patches. The accuracy gap cannot isolate a model improvement.',
        'संरचना समान है। प्रशिक्षित भार और परीक्षण समूह अलग हैं। दोनों परिणाम पैच स्तर के हैं। अंतर से मॉडल सुधार सिद्ध नहीं होता।')}</p>
      <button type="button" aria-pressed={rates} className="rounded-xl bg-teal-800 px-4 py-2 text-sm font-bold text-white" onClick={()=>setRates(!rates)}>
        {rates?t('Show counts','संख्या'):t('Show row percentages','पंक्ति प्रतिशत')}
      </button>
    </div>
    <div className="grid gap-4 lg:grid-cols-2">
      {groups.map(({title,meta,scores,matrix,method,source,note},index)=>{
        if(index===(isOriginal?0:1)&&!verified)return <section key={title} className="rounded-xl bg-amber-50 p-5" role="alert"><h3>{title}</h3>{t('Evaluation snapshot mismatch. Check the report and checkpoint before quoting metrics.','रिपोर्ट और चेकपॉइंट का मिलान आवश्यक है।')}</section>
        const [[tn,fp],[fn,tp]]=matrix
        const total=tn+fp+fn+tp
        const metrics=[
          [t('Accuracy','सटीकता'),percent(scores.accuracy)],
          [t('Precision','प्रिसीजन'),percent(scores.precision)],
          [t('Recall','रिकॉल'),percent(scores.recall)],
          [t('Specificity','विशिष्टता'),percent(tn/(tn+fp))],
          ['F1',percent(scores.f1)],['ROC-AUC',scores.roc_auc.toFixed(6)]
        ]
        return <section key={title} className="min-w-0 space-y-4 rounded-2xl border border-slate-200 bg-white p-4 text-sm leading-6">
          {active===meta.version&&<strong className="rounded bg-teal-100 px-2 py-1 text-teal-900">{t('Selected checkpoint','चयनित मॉडल')}</strong>}
          <h3 className="text-lg font-extrabold leading-6 text-slate-900">{title}</h3>
          <div className={'rounded-xl p-4 text-white '+(index?'bg-teal-800':'bg-[#173b5c]')}>
            <strong className="text-3xl tabular-nums">{count(total)}</strong> {t('test patches','परीक्षण पैच')}
            <p>IDC− {count(tn+fp)} · IDC+ {count(fn+tp)} ({percent((fn+tp)/total)})</p>
          </div>
          <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">{metrics.map(([k,v])=><div className="rounded-xl bg-slate-50 p-2" key={k}>
            <dt className="text-xs text-slate-600">{k}</dt><dd className="font-bold tabular-nums text-slate-900">{v}</dd>
          </div>)}</dl>
          <table className="w-full table-fixed text-center tabular-nums">
            <caption className="pb-2 text-left text-xs font-semibold">{t('Confusion matrix · Actual rows × predicted columns','भ्रम मैट्रिक्स · वास्तविक पंक्ति × अनुमानित स्तंभ')}</caption>
            <thead><tr><th>IDC</th><th scope="col">−</th><th scope="col">+</th></tr></thead>
            <tbody>{matrix.map((row,i)=><tr key={i}><th scope="row">{i?'IDC+':'IDC−'}</th>{row.map((v,j)=><td key={j} className={'border-2 border-white py-2 font-bold '+(i===j?'bg-teal-100':'bg-amber-100')}>{rates?(100*v/(row[0]+row[1])).toFixed(1)+'%':count(v)}</td>)}</tr>)}</tbody>
          </table>
          <p>{t('False positives','गलत धनात्मक')} {count(fp)} · {t('False negatives','गलत ऋणात्मक')} {count(fn)}</p>
          <p>{method}</p>
          {index===1&&<p className="text-xs">{count(counts.files)} PNG − {count(counts.augmented)} {t('augmented','संवर्धित')} − {counts.wrongSize} {t('other sizes','अन्य आकार')} = {count(counts.eligible)}</p>}
          <p className={'rounded-lg p-2 font-semibold '+(index?'bg-amber-50 text-amber-950':'bg-sky-50 text-sky-950')}>{note}</p>
          <div className="space-y-1 border-t pt-3 text-xs leading-5 text-slate-600 [overflow-wrap:anywhere]">
            <p className="font-semibold text-slate-900">{meta.checkpoint}</p>
            <p className="break-all font-mono">SHA-256 · {meta.version}</p>
            <p>{meta.split} · {meta.evaluator}</p>
            <p>{source}</p>
            {active===meta.version&&live!==undefined&&!data&&<p>{t('Saved snapshot · live metrics unavailable','सहेजे गए आँकड़े · लाइव मेट्रिक्स अनुपलब्ध')}</p>}
          </div>
        </section>
      })}
    </div>
    <p className="text-xs leading-5 text-slate-600">{t('Both use RGB → 224×224 → ImageNet normalization → EfficientNet-B3 + Swin-Tiny → softmax argmax. Dataset labels are benign (0, IDC−) and malignant (1, IDC+). ROC-AUC uses class 1 scores. Neither evaluation measures patient-level performance.',
      'दोनों में RGB → 224×224 → ImageNet सामान्यीकरण → EfficientNet-B3 + Swin-Tiny → अधिकतम सॉफ्टमैक्स। लेबल benign (0, IDC−) और malignant (1, IDC+) हैं। ROC-AUC वर्ग 1 के स्कोर पर है। ये रोगी स्तर के परिणाम नहीं हैं।')}</p>
  </div>
}
