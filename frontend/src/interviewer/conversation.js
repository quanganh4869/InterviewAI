// Keep the existing session API authoritative for questions and answers.
export function nextTurn(questions, answers, index, previous, english){
  const question=questions[index]
  if(!question)return null
  const answered=new Set((answers||[]).map(a=>a.question_id))
  if(questions.every(q=>answered.has(q.id))){
    if(previous==='closing')return null
    return {id:'closing',text:english(questions.at(-1).question_text)
      ? 'Thank you for your answers. Please click Finish Interview to complete.'
      : 'Cảm ơn bạn đã trả lời tất cả câu hỏi. Vui lòng bấm Kết thúc phỏng vấn để hoàn tất.'}
  }
  if(previous===index)return null
  const text=question.question_text
  if(!index)return {id:index,text}
  const intro=answered.has(questions[index-1].id)
    ? (english(text)?'Thank you for your answer. Here is the next question. ':'Cảm ơn câu trả lời của bạn. Sau đây là câu hỏi tiếp theo. ')
    : (english(text)?'Question number '+(index+1)+'. ':'Câu hỏi số '+(index+1)+'. ')
  return {id:index,text:intro+text}
}

export function conversationState({recording,speaking,finished,busy,turn}){
  if(recording)return 'Listening'
  if(speaking)return 'Speaking'
  if(finished||turn==='closing')return 'Closing'
  if(busy)return 'Thinking'
  if(turn<0)return 'Greeting'
  return 'Listening'
}
