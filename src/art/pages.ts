import type { Ink } from './kit';
import { kolobok, heart, daisy, cloud, sun, tuft, pine, lolly, bee, mushroom } from './props';

export interface Page { title: string; cap: string; draw(g: Ink): void }

/** The book: cover, the tale in order, and a bonus page. Art is in 800 x 1000 units. */
export const pages: Page[] = [
  { title: "Kolobok's Great Escape", cap: "A colouring book for Oksi, from Foxik", draw(g) {
    for (let i=0;i<16;i++){ const a = i/16*Math.PI*2 - Math.PI/2, a1 = a-0.11, a2 = a+0.11;
      g.S(g.P(`M${400+Math.cos(a1)*190} ${530+Math.sin(a1)*190} L ${400+Math.cos(a)*318} ${530+Math.sin(a)*318} L ${400+Math.cos(a2)*190} ${530+Math.sin(a2)*190} Z`),5); }
    g.sprite('kolobok',[400,722],()=>kolobok(g,400,530,195,'happy'));
    g.S(g.P('M80 70 L720 70 L688 125 L720 180 L80 180 L112 125 Z'));
    g.L(g.P('M112 125 L80 70 M688 125 L720 70'),0.1);
    g.text('KOLOBOK',400,128,78);
    g.S(g.R(150,860,500,84,42));
    g.text('for Oksi · from Foxik',400,903,38);
    daisy(g,110,300,46); daisy(g,690,290,40); daisy(g,96,770,38); daisy(g,706,780,46);
    heart(g,170,880,0.9); heart(g,632,880,0.9); heart(g,690,430,0.8); heart(g,112,440,0.7);
  }},
  { title: "Fresh from the oven", cap: "Grandma scraped the flour bin and baked one very round, very smug boy.", draw(g) {
    for (let y=700;y<980;y+=95) g.L(g.P(`M20 ${y} L780 ${y}`),5);
    for (let x=130;x<780;x+=110) g.L(g.P(`M${x} 700 L${x} 980`),5);
    g.S(g.R(170,140,460,430,14));
    g.L(g.P('M400 140 L400 570 M170 355 L630 355'),6);
    g.sprite('sun',[268,236],()=>sun(g,268,236,34));
    g.sprite('cloud',[520,282],()=>cloud(g,450,300,0.9));
    g.S(g.P('M120 112 L300 112 C 250 300 300 460 205 640 L120 640 Z'));
    g.S(g.P('M680 112 L500 112 C 550 300 500 460 595 640 L680 640 Z'));
    g.L(g.P('M120 470 Q 180 500 262 452 M680 470 Q 620 500 538 452'),5);
    g.S(g.R(96,96,608,20,10));
    g.S(g.R(100,610,600,44,10));
    g.S(g.R(165,580,135,26,13)); g.S(g.R(132,586,38,14,7)); g.S(g.R(295,586,38,14,7));
    g.L(g.P('M565 610 L 590 520 M590 520 L 608 610'),0.1);
    g.sprite('flower',[590,548],()=>{ g.L(g.P('M590 548 L590 460'),5); g.L(g.P('M590 505 q 26 -14 36 -2 q -20 18 -36 2'),4); daisy(g,590,440,34); });
    g.S(g.P('M552 612 L628 612 L616 548 L564 548 Z'));
    g.sprite('kolobok',[410,608],()=>kolobok(g,410,522,96,'smug'));
    g.sprite('steam',[420,400],()=>g.L(g.P('M370 400 q -16 -22 0 -44 q 16 -22 0 -44 M420 392 q -16 -22 0 -44 q 16 -22 0 -44 M470 402 q -16 -22 0 -44'),4));
  }},
  { title: "Absolutely not", cap: "He had no plans to be breakfast. So he rolled off the windowsill and out the gate.", draw(g) {
    g.S(g.P('M20 560 C 200 500 560 590 780 520 L780 980 L20 980 Z'));
    g.sprite('sun',[640,170],()=>sun(g,640,170,58));
    g.sprite('cloud1',[193,174],()=>cloud(g,120,190,1.1)); g.sprite('cloud2',[418,118],()=>cloud(g,360,130,0.8));
    g.S(g.R(150,462,84,64,0)); g.S(g.P('M138 468 L192 420 L246 468 Z')); g.S(g.R(178,478,28,26,3)); g.S(g.R(212,420,14,30,2));
    g.L(g.P('M330 980 C 360 800 420 650 410 548 M570 980 C 520 800 465 650 432 552'),6);
    g.sprite('lolly1',[92,720],()=>lolly(g,92,720,90,58));
    g.sprite('lolly2',[690,930],()=>lolly(g,690,930,150,90));
    g.sprite('daisy1',[120,880],()=>daisy(g,120,880,30)); g.sprite('daisy2',[210,950],()=>daisy(g,210,950,22)); g.sprite('daisy3',[600,640],()=>daisy(g,600,640,22));
    tuft(g,60,820); tuft(g,250,700); tuft(g,560,720); tuft(g,700,640);
    g.L(g.P('M190 720 L 270 720 M175 770 L 268 770 M200 820 L 280 820'),6);
    g.S(g.C(296,862,22),5); g.S(g.C(262,880,16),5);
    g.sprite('kolobok',[420,878],()=>kolobok(g,420,770,120,'happy'));
  }},
  { title: "The Hare", cap: "“I’m going to eat you!” said the Hare. “Bold of you,” said Kolobok, and rolled on.", draw(g) {
    for (const [x,w] of [[60,44],[200,34],[690,46]]){
      g.S(g.R(x,20,w,620,0));
      for (let y=80;y<620;y+=86) g.L(g.P(`M${x+4} ${y} l ${w*0.5} 8 M${x+w-4} ${y+40} l ${-w*0.4} 6`),5);
    }
    g.S(g.P('M20 600 C 220 570 520 650 780 590 L780 980 L20 980 Z'));
    g.sprite('hare',[570,862],()=>{
    g.S(g.C(672,780,26));
    g.S(g.E(570,720,95,128));
    g.L(g.E(570,750,55,78),5);
    g.S(g.E(528,852,46,20)); g.S(g.E(615,852,46,20));
    g.S(g.P('M556 640 L604 640 L580 770 Z')); g.L(g.P('M564 670 l 18 6 M570 705 l 16 4'),4);
    g.L(g.P('M570 640 l -14 -34 M580 640 l 0 -38 M590 640 l 14 -34'),5);
    g.S(g.E(512,678,20,46,0.5)); g.S(g.E(628,678,20,46,-0.5));
    g.S(g.E(528,380,27,92,-0.18)); g.L(g.E(530,392,12,64,-0.18),4);
    g.S(g.E(616,380,27,92,0.2)); g.L(g.E(614,392,12,64,0.2),4);
    g.S(g.C(570,520,86));
    { const e = g.group(); g.eye(538,500,10,e); g.eye(602,500,10,e); }
    g.S(g.E(570,538,13,9),4);
    g.S(g.R(561,552,18,18,3),4);
    g.L(g.P('M570 547 q -14 16 -30 4 M570 547 q 14 16 30 4'),4);
    g.L(g.P('M520 545 L 470 535 M520 556 L 474 562 M620 545 L 670 535 M620 556 L 666 562'),3);
    g.L(g.C(516,532,12),3); g.L(g.C(624,532,12),3);
    });
    mushroom(g,130,880,1); mushroom(g,700,930,0.7);
    tuft(g,300,920); tuft(g,420,660); tuft(g,740,690);
    g.sprite('kolobok',[240,884],()=>kolobok(g,240,790,105,'smug'));
  }},
  { title: "The Wolf", cap: "The Wolf tried a grumpy face. Kolobok sang him a song about how fast he was. Gone.", draw(g) {
    g.S(g.P('M20 640 C 260 610 520 670 780 630 L780 980 L20 980 Z'));
    pine(g,90,660,1); pine(g,230,640,0.75); pine(g,720,650,0.95);
    g.sprite('cloud',[450,155],()=>cloud(g,380,170,1));
    g.sprite('wolf',[560,880],()=>{
    g.S(g.P('M650 860 C 770 850 790 720 730 670 C 726 760 690 800 640 820 Z'));
    g.S(g.P('M468 874 C 448 760 480 622 560 602 C 640 622 672 760 652 874 Z'));
    g.L(g.P('M512 640 l 16 30 l 12 -24 l 14 30 l 12 -30 l 14 24 l 16 -30'),4);
    g.S(g.R(504,770,38,108,17)); g.S(g.R(578,770,38,108,17));
    g.S(g.P('M472 470 L 456 356 L 516 418 L 604 418 L 664 356 L 648 470 C 638 566 482 566 472 470 Z'));
    g.L(g.P('M474 384 L 482 438 L 506 422 Z M646 384 L 638 438 L 614 422 Z'),4);
    g.L(g.P('M492 445 l 36 14 M628 445 l -36 14'),5);
    { const e = g.group(); g.eye(516,474,10,e); g.eye(604,474,10,e); }
    g.S(g.E(560,530,56,38));
    g.dotE(560,506,17,11);
    g.L(g.P('M560 517 v 18 q -18 16 -32 4 M560 535 q 18 16 32 4'),4);
    });
    tuft(g,300,900); tuft(g,700,920); tuft(g,420,690);
    daisy(g,380,900,26);
    g.sprite('kolobok',[230,884],()=>kolobok(g,230,790,105,'happy'));
    g.sprite('note',[342,640],()=>{ g.L(g.P('M330 640 q 12 -20 24 0 M352 610 l 0 30'),4); g.L(g.C(344,642,9),4); });
  }},
  { title: "The Bear", cap: "The Bear was very big and very hungry, but mostly for honey. Kolobok did not wait to check.", draw(g) {
    g.S(g.P('M20 640 C 250 600 550 660 780 600 L780 980 L20 980 Z'));
    g.sprite('sun',[120,140],()=>sun(g,120,140,50));
    g.sprite('cloud',[630,135],()=>cloud(g,560,150,1));
    g.sprite('bear',[540,935],()=>{
    g.S(g.E(540,760,165,170));
    g.L(g.E(540,790,100,112),5);
    g.S(g.E(450,925,62,34)); g.S(g.E(632,925,62,34));
    g.S(g.P('M470 770 L610 770 Q645 870 602 910 L478 910 Q435 870 470 770 Z'));
    g.S(g.R(458,748,164,28,12));
    g.L(g.P('M488 776 q 4 26 10 0 M560 776 q 4 32 10 0'),4);
    g.text('МЁД',540,850,40);
    g.S(g.E(430,772,40,82,0.5)); g.S(g.E(652,772,40,82,-0.5));
    g.S(g.C(430,330,48)); g.L(g.C(430,332,24),4);
    g.S(g.C(650,330,48)); g.L(g.C(650,332,24),4);
    g.S(g.C(540,440,130));
    g.S(g.E(540,500,64,46));
    g.dotE(540,478,22,15);
    g.L(g.P('M540 492 v 18 q -18 16 -32 2 M540 510 q 18 16 32 2'),4);
    { const e = g.group(); g.eye(488,420,11,e); g.eye(592,420,11,e); }
    g.L(g.C(462,476,16),3); g.L(g.C(618,476,16),3);
    });
    g.sprite('bee1',[720,300],()=>bee(g,720,300)); g.sprite('bee2',[330,250],()=>bee(g,330,250)); g.sprite('bee3',[690,520],()=>bee(g,690,520));
    g.L(g.P('M300 260 q -30 30 -10 60 q 20 30 -10 60'),3);
    tuft(g,330,960); tuft(g,740,700); tuft(g,60,700);
    g.sprite('kolobok',[190,913],()=>kolobok(g,190,830,92,'oops'));
  }},
  { title: "The Fox", cap: "The Fox was charming. In our version she didn’t eat him. They just had tea, because Foxik says so.", draw(g) {
    g.S(g.P('M20 760 C 300 735 500 790 780 750 L780 980 L20 980 Z'));
    g.sprite('cloud1',[163,165],()=>cloud(g,90,180,1)); g.sprite('cloud2',[618,108],()=>cloud(g,560,120,0.8));
    g.S(g.P('M300 700 L300 900 Q400 935 500 900 L500 700 Z'));
    g.L(g.P('M340 740 q 8 60 0 120 M420 750 q -8 60 4 130 M468 730 q 8 50 -2 110'),4);
    g.S(g.E(400,700,100,28)); g.L(g.E(400,700,62,16),4); g.L(g.E(400,700,26,7),4);
    g.S(g.P('M328 648 L392 648 Q390 696 360 696 Q330 696 328 648 Z')); g.L(g.P('M392 658 q 22 6 0 26'),5);
    g.S(g.P('M414 648 L478 648 Q476 696 446 696 Q416 696 414 648 Z')); g.L(g.P('M414 658 q -22 6 0 26'),5);
    g.sprite('steam',[400,625],()=>g.L(g.P('M350 625 q -10 -14 0 -28 q 10 -14 0 -28 M452 625 q -10 -14 0 -28 q 10 -14 0 -28'),4));
    g.sprite('fox',[620,906],()=>{
    g.S(g.P('M644 884 C 792 884 806 700 724 640 C 764 740 722 822 652 834 Z'));
    g.L(g.P('M732 650 C 742 660 760 676 772 704'),5);
    g.S(g.P('M560 904 C 540 800 560 690 620 670 C 680 690 700 800 680 904 Z'));
    g.L(g.P('M586 690 Q 620 790 654 690'),5);
    g.S(g.R(574,840,30,64,14)); g.S(g.R(636,840,30,64,14));
    g.S(g.P('M540 520 L554 426 L596 478 L644 478 L686 426 L700 520 C 690 592 642 640 620 650 C 598 640 550 592 540 520 Z'));
    g.L(g.P('M552 446 L 560 492 L 580 478 Z M688 446 L 680 492 L 660 478 Z'),4);
    g.L(g.P('M556 548 Q 594 560 620 622 Q 646 560 684 548'),4);
    g.L(g.P('M576 532 q 14 -14 28 0 M636 532 q 14 -14 28 0'),5);
    g.dot(620,628,10);
    g.L(g.C(574,566,11),3); g.L(g.C(666,566,11),3);
    });
    g.sprite('heart1',[400,520],()=>heart(g,400,520,1.1)); g.sprite('heart2',[500,440],()=>heart(g,500,440,0.7)); g.sprite('heart3',[290,460],()=>heart(g,290,460,0.6));
    tuft(g,80,860); tuft(g,520,950);
    g.sprite('kolobok',[190,890],()=>kolobok(g,190,800,100,'happy'));
  }},
  { title: "Bonus: the neck situation", cap: "He tried a scarf. It slid off. He tried a tie. Also slid off. The hat stayed. Necks are overrated.", draw(g) {
    g.L(g.P('M20 830 L780 830'),6);
    for (let x=100;x<780;x+=120) g.L(g.P(`M${x} 20 L${x} 830`),3);
    g.S(g.E(130,430,82,140)); g.L(g.E(130,430,62,120),4);
    g.L(g.P('M110 360 l 30 -30 M100 400 l 50 -50'),4);
    g.L(g.E(430,800,150,20),4);
    g.sprite('kolobok',[430,745],()=>{
      kolobok(g,430,580,185,'smug');
      g.S(g.R(355,250,150,150,10));
      g.S(g.R(355,362,150,28,0));
      g.S(g.E(430,402,124,24));
    });
    g.S(g.E(260,900,130,34)); g.L(g.E(258,895,74,15),4);
    g.L(g.P('M180 892 l 0 36 M220 905 l 0 34 M300 905 l 0 34 M340 892 l 0 34'),4);
    g.L(g.P('M390 900 l 14 46 M402 896 l 22 42 M410 888 l 30 34'),4);
    g.S(g.P('M560 870 L612 896 L560 922 Z')); g.S(g.P('M664 870 L612 896 L664 922 Z')); g.S(g.C(612,896,12),5);
    g.L(g.P('M640 560 q 50 -20 70 30 M705 575 l 8 20 l -22 -2'),4);
    g.sprite('heart',[690,180],()=>heart(g,690,180,0.9)); g.sprite('daisy',[700,320],()=>daisy(g,700,320,34));
  }}
];
