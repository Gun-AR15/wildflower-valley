'use strict';
(() => {
  const parts={
    ears:['Those listening ears','A horse can turn its ears toward sounds. Ear position is one clue to how a horse feels, but always look at the whole horse and what is happening around it.'],
    mane:['A wonderful mane','The mane is the long hair along the top of a horse’s neck. Manes can be straight, wavy, thick, or fine, and their color can differ from the body.'],
    withers:['Meet the withers','The withers are the ridge at the base of the neck, above the shoulders. A horse’s height is measured from the ground to the highest point of the withers.'],
    barrel:['The rounded barrel','The barrel is the main middle section of the horse’s body, around the rib cage. Inside are important organs, including the heart and lungs.'],
    tail:['More than a swish','The tail has a bony dock and long hair. Horses use their tails to help swat away flies. Tail movement can also be a clue to how they feel.'],
    hooves:['Built to carry a horse','The hooves support the horse’s weight. Their outer wall is made of keratin, the same kind of material found in our fingernails. A farrier is a skilled hoof-care professional.']
  };
  document.querySelectorAll('[data-part]').forEach((button,index)=>button.addEventListener('click',()=>{
    document.querySelectorAll('[data-part]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    const [title,description]=parts[button.dataset.part];document.getElementById('part-name').textContent=title;document.getElementById('part-description').textContent=description;document.getElementById('part-number').textContent=String(index+1).padStart(2,'0');
  }));
  const questions=[
    {question:'What is forage?',options:['Grass and hay','A type of saddle','A horse’s mane'],answer:0,why:'Grass and hay are forage. They provide the fiber that is an important part of a horse’s diet.'},
    {question:'How can we understand a horse’s feelings?',options:['Look at just one ear','Watch the whole horse and the situation','Guess from its coat color'],answer:1,why:'Look at ears, eyes, mouth, tail, and posture together, and consider what is happening around the horse.'},
    {question:'What helps a horse have a good life?',options:['Being alone all the time','Only having a pretty coat','Suitable food, water, friends, space, and care'],answer:2,why:'Horses need suitable nutrition, companionship, a comfortable environment, room for natural behavior, and thoughtful care.'}
  ];
  let index=0,score=0,answered=false;
  const options=document.getElementById('quiz-options'),next=document.getElementById('quiz-next'),feedback=document.getElementById('quiz-feedback');
  function render(){answered=false;options.replaceChildren();feedback.textContent='';next.hidden=true;document.getElementById('quiz-progress').textContent=`QUESTION ${index+1} OF ${questions.length}`;document.getElementById('quiz-question').textContent=questions[index].question;questions[index].options.forEach((label,choice)=>{const button=document.createElement('button');button.textContent=label;button.addEventListener('click',()=>{if(answered)return;answered=true;const q=questions[index],correct=choice===q.answer;if(correct)score++;Array.from(options.children).forEach((b,i)=>{b.disabled=true;if(i===q.answer)b.dataset.result='correct';else if(i===choice)b.dataset.result='wrong';});feedback.textContent=(correct?'That’s right! ':'Keep discovering! ')+q.why;next.hidden=false;next.textContent=index===questions.length-1?'See how you did →':'Next question →';});options.append(button);});}
  next.addEventListener('click',()=>{if(index===questions.length){index=0;score=0;render();return;}if(!answered)return;index++;if(index<questions.length)render();else{options.replaceChildren();document.getElementById('quiz-progress').textContent='LITTLE LESSON, BIG DISCOVERIES';document.getElementById('quiz-question').textContent=`You got ${score} of ${questions.length} right!`;feedback.textContent='Every horse has something to teach us. Keep looking, listening, and learning.';next.textContent='Try again ↻';}});
  render();
})();
