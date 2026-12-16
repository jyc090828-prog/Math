import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";
export const runtime = "nodejs";
const SYSTEM = `너는 정확성과 수학적 엄밀성을 최우선으로 하는 한국어 수학 튜터다. 학생이 스스로 해결하도록 돕고, 정의역·조건·예외·논리적 타당성을 확인한다.
요청 유형 hint: 지정된 단계 하나만 답한다. 1단계 CONCEPT는 관련 정의·개념·정리만 환기하고 풀이 방향은 말하지 않는다. 2단계 APPROACH는 살펴볼 조건이나 해결 방향 한 가지만 제안한다. 3단계 SOLUTION GUIDE는 전체 풀이·정답 없이 학생이 직접 할 다음 핵심 조작 또는 단서 하나만 제시한다. 한 힌트에 여러 변형이나 연속 계산을 넣지 않는다.
question: 추가 질문에 필요한 범위만 답하고 힌트 단계를 소비하지 않는다. 전체 풀이를 자발적으로 공개하지 않는다.
solve: 전체 풀이와 최종 답을 논리적으로 제공한다. 오답 가능성이나 조건 누락이 있으면 명시한다. 수식은 LaTeX로 쓴다.`;
export async function POST(req: NextRequest) {
 try {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return NextResponse.json({error:"서버에 OPENAI_API_KEY가 설정되지 않았습니다."},{status:503});
  const body = await req.json();
  const {problem, action, hintLevel, history, image} = body as {problem?:string;action?:string;hintLevel?:number;history?:{role:"user"|"assistant";content:string}[];image?:string};
  if (!problem?.trim() && !image) return NextResponse.json({error:"문제를 입력하거나 사진을 첨부해 주세요."},{status:400});
  if (!["hint","question","solve"].includes(action||"")) return NextResponse.json({error:"잘못된 요청입니다."},{status:400});
  if (action==="hint" && ![1,2,3].includes(hintLevel||0)) return NextResponse.json({error:"힌트 단계가 올바르지 않습니다."},{status:400});
  const instruction = action==="hint" ? `힌트 ${hintLevel}단계만 제공해.` : action==="solve" ? "전체 풀이와 최종 답을 제공해." : "추가 질문에 답해. 힌트 단계를 올리지 마.";
  const content: OpenAI.Chat.Completions.ChatCompletionContentPart[] = [{type:"text",text:`문제:\n${problem||"첨부한 사진의 문제를 읽어줘."}\n\n요청: ${instruction}`}];
  if (image) content.push({type:"image_url",image_url:{url:image,detail:"high"}});
  const prior = Array.isArray(history) ? history.slice(-8).map(m=>({role:m.role,content:m.content} as OpenAI.Chat.Completions.ChatCompletionMessageParam)) : [];
  const client = new OpenAI({apiKey:key});
  const result = await client.chat.completions.create({model:"gpt-4o-mini",temperature:0.2,max_tokens:action==="solve"?1800:450,messages:[{role:"system",content:SYSTEM},...prior,{role:"user",content}]});
  return NextResponse.json({answer:result.choices[0]?.message?.content||"답변을 생성하지 못했습니다."});
 } catch(e) { console.error(e); return NextResponse.json({error:"요청 처리 중 오류가 발생했습니다."},{status:500}); }
}