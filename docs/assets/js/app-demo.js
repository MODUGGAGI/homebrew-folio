'use strict';

/*
 * SHOWCASE: the app demo's script and timing, all in one place (milliseconds).
 * A scene plays only when its tab is clicked (scene one also plays once when the window first comes into view), always
 * from the state the scenes before it leave. Its `steps` are things the pointer clicks, in order; a click does
 * exactly what that control does in the app (see `act`). A step can carry its own `hold`; `type` types that text
 * into the clicked field; `scroll` moves the pointer there without pressing.
 *   lead:  pause after a scene starts, before the pointer moves
 *   move:  pointer travel time to the next target
 *   press: pointer down before the click lands
 *   loop:  pause after a scene's last step before it plays again from the start
 *   hold:  wait after a click before the next step
 *   key:   time per typed letter
 *   load:  how long 공고를 불러오는 중… shows before the page is loaded
 */
const POSTING_URL = 'https://recruit.webtoonscorp.com/rcrt/view.do?annoId=30005648';
// The sentence the last scene types at the end of the second answer, so the character count moves.
const CL_TYPED = ' k6로 초당 500건의 조회 부하를 걸어 커넥션 풀 크기를 맞추고 오류율 0%를 확인했습니다.';
const SHOWCASE = {
  lead: 350,
  move: 600,
  press: 130,
  loop: 1600,
  hold: 900,
  key: 26,
  load: 1200,
  scenes: [
    { tab: '버전 관리', title: '고칠 때마다 버전으로', text: '고칠 때마다 버전이 쌓이고 최신 버전과 이전 버전들을 비교해요.', note: '※ 수정된 부분을 직접 짚어 주는 비교는 HTML 이력서에서만 지원해요.',
      steps: [
        { at: 'row:resume', hold: 500 },
        { at: 'ver:resume:1', hold: 1000 },
        { at: 'ver:resume:2', hold: 1000 },
        { at: 'ver:resume:3', hold: 1000 },
        { at: 'ver:resume:4', hold: 800 },
        { at: 'tb:compare', hold: 2200 },
        { at: 'tb:compare' },
      ] },
    { tab: '공고별 이력서 / 자기소개서', title: '공고마다 따로 두는 이력서와 자기소개서', text: '공고 주소만 붙여 넣으면 본문까지 저장되고, 공고마다 이력서와 자기소개서를 따로 다듬어요.',
      steps: [
        { at: 'sb:addApp', hold: 500 },
        { at: 'sheet:url', type: POSTING_URL, hold: 400 },
        { at: 'sheet:load', hold: 2000 },
        { at: 'sheet:add', hold: 1050 },
        { at: 'post:scroll:560', scroll: true, hold: 1100 },
        { at: 'ver:tailored:2', hold: 1500 },
        { at: 'app:cl', hold: 900 },
        { at: 'cl:answer:2', type: CL_TYPED, hold: 2200 },
      ] },
    { tab: '채용 일정 관리', title: '마감일이 모이는 캘린더', text: '마감일과 면접, 코딩 테스트 일정이 캘린더에 모이고 다가오는 일정부터 차례로 보여 줘요.',
      steps: [
        { at: 'sw:calendar', hold: 1700 },
        { at: 'chip:naver', hold: 1800 },
        { at: 'chip:webtoon', hold: 2000 },
        { at: 'step:socar:2', hold: 2000 },
        { at: 'step:hyundai:1', hold: 1800 },
        { at: 'cal:back', hold: 1400 },
      ] },
    { tab: '스터디', title: '같이 취준하는 친구들과 나누는 공고', text: '같이 취준하는 친구들과 스터디를 만들고, 좋은 공고를 발견하면 바로 나눠 보세요.', note: '※ 내 공고에 추가하면 자동으로 스터디에 공유돼요. 이력서, 자기소개서, 진행 상태는 보이지 않아요.',
      steps: [
        { at: 'sw:rooms', hold: 1500 },
        { at: 'rp:musinsa', hold: 1500 },
        { at: 'take:musinsa', hold: 2600 },
        { at: 'rp:coupang', hold: 1400 },
      ] },
    { tab: 'AI 에이전트 추천함', title: 'AI 에이전트가 찾아 주는 공고', text: 'AI 에이전트에게 추천함 링크를 알려 주면, 찾아 준 공고가 Folio에 바로 들어와요.', note: '※ 가져오기를 눌러야 내 공고가 돼요. 이미 추가한 공고는 따로 표시해요.',
      steps: [
        { at: 'sw:agents', hold: 1500 },
        { at: 'ar:ridi', hold: 1500 },
        { at: 'agent:take', hold: 2600 },
      ] },
  ],
};

(() => {
  const frame = document.getElementById('app-demo');
  if (!frame) return;

  /* Data: the demo library. Notes come from assets/docs/<doc>/notes.json; these are the fallback (file://). */
  const DOCS = 'assets/docs/';
  const NOTES = {
    resume: ['첫 초안', '경력과 프로젝트 내용 채우기', '강조 디자인으로 새 단장', '차분하게 정리하고 성과 보충'],
    portfolio: ['사례 두 개로 첫 구성', '모아장 사례와 숫자 추가', '제목 바꾸고 위젯 지표 추가'],
    tailored: ['이력서 v4에서 서버 경험 중심으로 맞춤', '캐시 수치와 부하 테스트 추가'],
    daangn: ['이력서 v4에서 당근 공고에 맞춤'],
  };
  const DATES = {
    resume: [[10, 2], [10, 19], [11, 3], [11, 12]],
    portfolio: [[10, 5], [10, 28], [11, 10]],
    tailored: [[11, 16], [11, 17]],
    daangn: [[10, 27]],
  };
  const MASTERS = { resume: { title: '이력서', icon: 'person' }, portfolio: { title: '포트폴리오', icon: 'stack' } };
  const APPS = [
    ['webtoon', 'NAVER WEBTOON', 'preparing'], ['naver', 'NAVER', 'preparing'], ['kakao', '카카오', 'preparing'],
    ['line', 'LINE', 'preparing'], ['baemin', '배달의민족', 'submitted'], ['daangn', '당근', 'submitted'], ['toss', '토스', 'submitted'],
    ['nexon', '넥슨', 'submitted'], ['socar', '쏘카', 'submitted'], ['hyundai', '현대오토에버', 'submitted'],
  ];
  const appImg = (k) => `<img src="assets/app/${k}.png" alt="">`;
  // ApplicationRow: the role under the company name.
  const ROLES = {
    webtoon: '[2027 상반기 채용연계형 인턴십] 네이버웹툰 백엔드 서버 개발', naver: '[2027 신입] 검색 백엔드 개발',
    kakao: '서버 개발자 (신입)', line: 'Backend Engineer', baemin: '서버 개발자', daangn: '백엔드 엔지니어', toss: 'Server Developer',
    nexon: '게임 서버 개발 (신입)', socar: '백엔드 엔지니어', hyundai: '클라우드 서버 개발',
  };
  // ApplicationStage: a submitted posting's selection steps. `date` is [month, day, time?] when the step is scheduled;
  // a dated step is a chip on the calendar (StageChip), and one still waited on from today is in 다가오는 일정 too.
  const STAGES = {
    baemin: [['서류 전형', 'passed'], ['1차 면접', 'passed', [11, 13, '오후 2:00']], ['최종 면접', 'passed', [11, 18, '오전 11:00']]],
    toss: [['서류 전형', 'passed'], ['1차 면접', 'waiting', [11, 24, '오후 2:00']]],
    nexon: [['서류 전형', 'passed'], ['코딩 테스트', 'waiting', [11, 22, '오후 2:00']]],
    socar: [['서류 전형', 'passed'], ['1차 면접', 'passed', [11, 16, '오전 10:00']], ['2차 면접', 'waiting', [11, 26, '오전 11:00']]],
    hyundai: [['서류 전형', 'passed'], ['코딩 테스트', 'failed', [11, 12, '오후 3:00']]],
  };
  // Application.submittedAt; a posting submitted in the demo was sent today.
  const SUBMIT_DAYS = { baemin: [11, 10], daangn: [11, 5], toss: [11, 14], nexon: [11, 6], socar: [11, 3], hyundai: [11, 2], webtoon: [11, 19], naver: [11, 19], kakao: [11, 19] };
  // Application.statusLabel and stageLabel: where the selection stands once submitted, the first step not passed.
  const stageLabel = (k) => {
    const st = STAGES[k];
    if (!st) return null;
    const open = st.find(([, r]) => r !== 'passed');
    return open ? (open[1] === 'failed' ? '불합격' : open[0]) : `${st[st.length - 1][0]} 합격`;
  };
  const passedAStep = (k) => (STAGES[k] || []).some(([, r]) => r === 'passed') && !(STAGES[k] || []).some(([, r]) => r === 'failed');

  // 친구 방 (Rooms.swift): made-up friends. Friends' postings have no icon: only the user's own postings do.
  const PEOPLE = {
    me: { name: '나', color: '#0088ff', me: true }, hw: { name: '현우', color: '#ff8d28' }, jy: { name: '지영', color: '#34c759' },
    ms: { name: '민수', color: '#af52de' }, sam: { name: 'Sam', color: '#ff2d55' }, yr: { name: '예린', color: '#00c7be' },
    dh: { name: '도현', color: '#5856d6' }, sb: { name: '수빈', color: '#ffcc00' },
  };
  const ROOMS = [
    { id: 'study', name: '백엔드 취준', members: ['me', 'hw', 'jy', 'ms'], code: 'K7QM-4D2X',
      postings: [
        { id: 'coupang', company: '쿠팡', role: 'Backend Engineer (신입)', host: 'coupang.jobs', brand: '#e0322b', by: ['hw'], dl: [11, 25, '18:00'], isNew: true },
        { id: 'musinsa', company: '무신사', role: '백엔드 개발자', host: 'corp.musinsa.com', brand: '#111', by: ['jy'], dl: [11, 30] },
        { id: 'ohou', company: '오늘의집', role: '서버 개발자', host: 'bucketplace.com', brand: '#35c5f0', by: ['ms'] },
        { id: 'yanolja', company: '야놀자', role: 'Java 백엔드 개발', host: 'careers.yanolja.co', brand: '#ff3478', by: ['hw', 'ms'], dl: [12, 2], isNew: true },
      ] },
    { id: 'class', name: '컴공 23학번', members: ['me', 'sam', 'yr', 'dh', 'sb', 'hw'], code: 'P3WN-8RKA', postings: [] },
  ];
  // The posting page every saved snapshot shows (jobPage): made up, laid out as a company's careers site would be.
  const JOB = {
    intro: '하루 수백만 명이 쓰는 서비스의 서버를 함께 만들 신입 백엔드 엔지니어를 찾습니다. 작은 팀에서 설계부터 배포와 운영까지 직접 맡아요.',
    sections: [
      ['이런 일을 해요', ['서비스의 API와 데이터 구조를 설계하고 개발합니다.', '트래픽이 몰리는 순간에도 안정적인 서버를 만듭니다.', '로그와 지표를 보며 느린 곳을 찾아 고칩니다.']],
      ['이런 분을 찾아요', ['Java, Kotlin 또는 Go로 웹 서버를 만들어 본 분', 'HTTP, 데이터베이스, 캐시에 대한 기본 이해가 있는 분', '모르는 것을 묻고 함께 답을 찾는 분']],
      ['이런 분이면 더 좋아요', ['직접 만든 서비스를 배포하고 운영해 본 분', '부하 테스트로 병목을 찾아 본 분']],
    ],
    steps: ['서류 전형', '코딩 테스트', '1차 면접', '최종 면접'],
  };
  // 에이전트 보기 (AgentInboxScreen.swift): one inbox, 피클's, with what its agent put in, newest first. A page read
  // shows its favicon; 당근 is already one of the user's postings, so it carries the green mark.
  const AGENT = { name: '피클', icon: 'assets/app/pickle.png' };
  const RECS = [
    { id: 'kakaopay', company: '카카오페이', role: '서버 개발자 (신입)', host: 'kakaopay.com', tile: ['#ffcd00', '#000'], dl: [11, 28], isNew: true },
    { id: 'ridi', company: '리디', role: '백엔드 엔지니어', host: 'ridicorp.com', tile: ['#1e9eff', '#fff'], dl: [12, 4], isNew: true },
    { id: 'daangn', company: '당근', role: '백엔드 엔지니어', host: 'about.daangn.com', icon: 'assets/app/daangn.png', tile: ['#ff6f0f', '#fff'], owned: true },
  ];
  // Applications a click can open. `doc` is the folder under assets/docs/ holding that application's resume.
  const APPINFO = {
    webtoon: { name: 'NAVER WEBTOON', role: '[2027 상반기 채용연계형 인턴십] 네이버웹툰 백엔드 서버 개발', host: 'recruit.webtoonscorp.com', doc: 'tailored', cover: true },
    // No saved posting page for this one, so opening it shows its resume instead of the posting.
    daangn: { name: '당근', role: '백엔드 엔지니어', host: 'about.daangn.com', doc: 'daangn', noPosting: true },
  };
  // The NAVER WEBTOON application's cover letter (CoverLetterView): a card per question.
  const COVER = [
    ['네이버웹툰 백엔드 인턴십에 지원한 이유와 입사 후 이루고 싶은 목표를 적어 주세요.',
      '포근랩에서 iOS 앱을 만들며 앱이 느린 순간의 절반은 서버 응답이라는 것을 배웠습니다. 화면 뒤에서 수많은 요청을 받아 내는 쪽의 일을 직접 해 보고 싶어 개인 프로젝트로 모아장 API를 만들어 운영하고 있습니다. 네이버웹툰은 새 회차가 열리는 순간 많은 독자가 한꺼번에 몰리는 서비스입니다. 그 순간에도 첫 화면이 빠르게 뜨도록 캐시와 API 구조를 다듬는 개발자가 되고 싶습니다.'],
    ['가장 어려웠던 기술적 문제와 해결 과정을 구체적으로 적어 주세요.',
      '모아장 API에서 가족이 같은 장보기 목록을 동시에 고치면 한 사람의 변경이 사라지는 문제가 있었습니다. 목록마다 버전 번호를 두고, 저장할 때 버전이 다르면 충돌로 돌려보내 클라이언트에서 병합하게 바꿨습니다. 이어서 자주 읽는 목록 조회를 Redis에 캐시하고 쓰기가 일어난 키만 지우도록 해 조회 p95를 140ms에서 12ms로 줄였습니다.'],
    ['팀에서 의견이 달랐던 경험과 그때 어떻게 했는지 적어 주세요.',
      '홈 화면 API를 하나로 합치자고 제안했을 때 서버 팀은 응답이 커져 캐시가 어려워진다고 걱정했습니다. 화면별 호출 기록을 모아 어떤 값이 함께 바뀌는지 보여 드렸고, 자주 바뀌는 부분만 따로 떼어 내는 안으로 합의했습니다. 그 결과 첫 화면 호출이 6회에서 2회로 줄었습니다.'],
  ];
  // The calendar (CalendarView.swift): November 2026, which starts on a Sunday, seen on Thursday the 19th. `day` is
  // the closing day in November, `time` shows when it closes before 23:59, `urgency` as deadlineUrgency gives it.
  // `resume` is the posting's newest resume: [version, note, date].
  const TODAY = 19;
  // The bar's title stands this far past the sidebar's edge, or (sidebar gone) beside the sidebar button.
  const TITLE_INSET = 18;
  const TITLE_BESIDE_BUTTON = 126;
  const MONTH_DAYS = 30;
  const CAL = {
    naver: { role: '[2027 신입] 검색 백엔드 개발', day: 20, time: '10:00', urgency: 'urgent', resume: [1, '이력서 v4에서 검색 서버 경험 중심으로', [11, 18]] },
    webtoon: { role: APPINFO.webtoon.role, day: 21, time: '17:00', urgency: 'soon', resume: [2, '캐시 수치와 부하 테스트 추가', [11, 17]], cover: true },
    kakao: { role: '서버 개발자 (신입)', day: 27, resume: [1, '이력서 v4에서 카카오 공고에 맞춤', [11, 15]], cover: true },
    line: { role: 'Backend Engineer', always: true },
    daangn: { day: 6 }, baemin: { day: 10 }, toss: { day: 14 }, nexon: { day: 7 }, socar: { day: 4 }, hyundai: { day: 3 },
  };
  const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
  // Fmt.weekday: "11월 20일 금요일". November 1st is a Sunday.
  const weekday = (d) => `11월 ${d}일 ${WEEKDAYS[(d - 1) % 7]}요일`;
  // The application the 공고 추가 scene adds; the sidebar starts without it.
  const NEW_APP = 'webtoon';
  const PAGE = { title: `${APPINFO.webtoon.role} | NAVER WEBTOON`, chars: '4,812' };
  // What each comparable document compares: the previous version on the left, the marked-up diff on the right.
  const COMPARE = {
    resume: { doc: 'resume', from: 3, to: 4, old: 'resume/v3/index.html', diff: 'resume/diff-4.html', ins: 6, del: 1 },
    webtoon: { doc: 'tailored', from: 1, to: 2, old: 'tailored/v1/index.html', diff: 'tailored/diff.html', ins: 4, del: 1 },
  };
  const diffCount = { ins: 5, del: 3 };
  // Like AppModel.canCompare: a previous version, or for an application's resume the 내 문서 version it started from.
  const canCompare = (s) => (MASTERS[s.sel] ? s.ver[s.sel] > 1 : !!APPINFO[s.sel]);
  const compareKey = (s) => (s.sel === 'resume' && s.ver.resume === 4 ? 'resume' : s.sel === 'webtoon' && s.item === 2 ? 'webtoon' : null);

  const day = ([m, d]) => `${m}월 ${d}일`;
  const stamp = (md) => `${day(md)} 오후 7:00`;
  const fullDay = ([m, d]) => `2026. ${m}. ${d}.`;

  const I = {
    person: '<rect x="1.5" y="3" width="13" height="10" rx="2"/><circle cx="5.5" cy="6.8" r="1.4"/><path d="M3.4 11c.4-1.1 1.2-1.7 2.1-1.7s1.7.6 2.1 1.7M9.6 6.5h3M9.6 9h3"/>',
    stack: '<rect x="2" y="5.5" width="12" height="8" rx="1.6"/><path d="M3.6 3.6h8.8M5.2 1.8h5.6"/>',
    plus: '<path d="M8 3v10M3 8h10"/>',
    trash: '<path d="M2.8 4.4h10.4M6.3 4.4V2.8h3.4v1.6M4.3 4.4l.7 8.8h6l.7-8.8"/>',
    sidebar: '<rect x="1.5" y="2.5" width="13" height="11" rx="2.5"/><path d="M6 2.5v11M3.2 5h1.2M3.2 7h1.2M3.2 9h1.2"/>',
    pencil: '<path d="M10.6 2.6l2.8 2.8-7.6 7.6H3v-2.8z"/>',
    plane: '<path class="solid-ic" d="M14.2 1.8 1.6 7.1l5.1 2.1 2.1 5.1z"/>',
    page: '<path d="M4 1.8h5.4l3 3v9.4H4z"/><path d="M6 7.2h4.4M6 9.6h4.4M6 12h2.8"/>',
    branch: '<path d="M4 2.2v3c0 2.4 4 2.4 4 4.8v3.8M12 2.2v3c0 2.4-4 2.4-4 4.8"/>',
    more: '<path d="M3.5 8h.01M8 8h.01M12.5 8h.01"/>',
    chevron: '<path d="M4 6l4 4 4-4"/>',
    split: '<rect x="1.5" y="2.5" width="13" height="11" rx="2"/><path d="M8 2.5v11"/>',
    pdf: '<path d="M4 1.8h5.4l3 3v9.4H4z"/><path d="M8.2 12.2V7.4M6.3 9.2l1.9-1.9 1.9 1.9"/>',
    open: '<rect x="2" y="2" width="12" height="12" rx="2.6"/><path d="M6.3 9.7l4-4M7 5.6h3.4V9"/>',
    quote: '<path d="M2.5 3.5h11M2.5 6.5h11M2.5 9.5h6.5"/><path class="solid-ic" d="M11 9.2h2.6v2.4c0 1.4-.8 2.3-2.1 2.6l-.3-.8c.7-.2 1-.7 1-1.4H11z"/>',
    folder: '<path d="M1.8 4.2c0-.8.6-1.4 1.4-1.4h3l1.4 1.6h5.2c.8 0 1.4.6 1.4 1.4v6.3c0 .8-.6 1.4-1.4 1.4H3.2c-.8 0-1.4-.6-1.4-1.4z"/><path d="M1.8 6.6h12.4"/>',
    grip: '<path d="M3 4.5h10M3 8h10M3 11.5h10"/>',
    sort: '<path d="M5 13V3M2.6 5.4 5 3l2.4 2.4M11 3v10M8.6 10.6 11 13l2.4-2.4"/>',
    link: '<path d="M6.8 9.2a2.6 2.6 0 0 0 3.7 0l2.1-2.1a2.6 2.6 0 0 0-3.7-3.7l-.7.7"/><path d="M9.2 6.8a2.6 2.6 0 0 0-3.7 0L3.4 8.9a2.6 2.6 0 0 0 3.7 3.7l.7-.7"/>',
    docs: '<rect x="5.2" y="4.6" width="8.6" height="10" rx="1.8"/><path d="M2.6 11.4V3.4c0-1 .8-1.8 1.8-1.8h6.2"/>',
    cal: '<rect x="1.8" y="2.8" width="12.4" height="11.4" rx="2.4"/><path d="M1.8 6.4h12.4M5.2 1.4v2.6M10.8 1.4v2.6"/>',
    check: '<path d="M3.6 8.4l2.9 2.9 5.9-6.6"/>',
    left: '<path d="M10 3.5 5.5 8l4.5 4.5"/>',
    right: '<path d="M6 3.5 10.5 8 6 12.5"/>',
    people: '<circle cx="6" cy="5.2" r="2.3"/><path d="M1.8 13.2c.4-2.4 2.1-3.7 4.2-3.7s3.8 1.3 4.2 3.7"/><circle cx="11.2" cy="5.8" r="1.8"/><path d="M11.6 9.6c1.6.2 2.6 1.4 2.9 3.4"/>',
    // The chosen segment's symbols, filled as `symbolVariant(.fill)` draws them.
    docsF: '<path class="solid-ic" d="M2.6 11.4V3.4c0-1 .8-1.8 1.8-1.8h6.2v.9H4.4c-.5 0-.9.4-.9.9v8z"/><rect class="solid-ic" x="5.2" y="4.6" width="8.6" height="10" rx="1.8"/>',
    peopleF: '<circle class="solid-ic" cx="6" cy="5.2" r="2.5"/><path class="solid-ic" d="M1.5 13.6c.3-2.7 2.2-4.3 4.5-4.3s4.2 1.6 4.5 4.3z"/><circle class="solid-ic" cx="11.3" cy="5.7" r="2"/><path class="solid-ic" d="M11.4 9.3c2 0 3.2 1.6 3.4 4.3h-3.3c0-1.7-.4-3.2-1.3-4.1.4-.1.8-.2 1.2-.2z"/>',
    calF: '<path class="solid-ic" d="M4.2 2.8h7.6c1.3 0 2.4 1.1 2.4 2.4v.8H1.8v-.8c0-1.3 1.1-2.4 2.4-2.4zM1.8 7.2h12.4v4.6c0 1.3-1.1 2.4-2.4 2.4H4.2c-1.3 0-2.4-1.1-2.4-2.4z"/><path d="M5.2 1.4v2.6M10.8 1.4v2.6"/>',
    refresh: '<path d="M13 8a5 5 0 1 1-1.6-3.7"/><path d="M11.9 1.8v2.9H9"/>',
    leave: '<path d="M9.6 2.4H4.2c-.8 0-1.4.6-1.4 1.4v8.4c0 .8.6 1.4 1.4 1.4h5.4"/><path d="M7.2 8h7M11.6 5.4 14.2 8l-2.6 2.6"/>',
    share: '<path d="M8 1.8v8.4M5.3 4.4 8 1.8l2.7 2.6"/><path d="M5.4 6.6H4.2c-.8 0-1.4.6-1.4 1.4v4.8c0 .8.6 1.4 1.4 1.4h7.6c.8 0 1.4-.6 1.4-1.4V8c0-.8-.6-1.4-1.4-1.4h-1.2"/>',
    xmark: '<path d="M4 4l8 8M12 4l-8 8"/>',
    checkCircle: '<circle class="solid-ic" cx="8" cy="8" r="6.6"/><path d="M5.2 8.2l1.9 1.9 3.8-4.2" stroke="#fff" stroke-width="1.8"/>',
  };
  const ic = (name) => `<svg viewBox="0 0 16 16" aria-hidden="true">${I[name]}</svg>`;
  // AgentGlyph (design/agents/pickle-glyph*.svg): the outline with filled eyes; chosen, a filled body with black eyes.
  const PICKLE = 'M12 3.663A5.9 5.9 0 0 1 20.337 12A5.9 5.9 0 0 1 12 20.337A5.9 5.9 0 0 1 3.663 12A5.9 5.9 0 0 1 12 3.663Z';
  const EYES = (cls) => `<ellipse class="${cls}" cx="9.6" cy="12.3" rx="1.5" ry="2.4"/><ellipse class="${cls}" cx="14.4" cy="12.3" rx="1.5" ry="2.4"/>`;
  const agentGlyph = (filled) => `<svg class="ag" viewBox="0 0 24 24" aria-hidden="true">${filled
    ? `<path class="solid-ic" fill-rule="evenodd" d="${PICKLE} M8.1 12.3a1.5 2.4 0 1 0 3 0a1.5 2.4 0 1 0 -3 0Z M12.9 12.3a1.5 2.4 0 1 0 3 0a1.5 2.4 0 1 0 -3 0Z"/>${EYES('eye')}`
    : `<path d="${PICKLE}"/>${EYES('solid-ic')}`}</svg>`;

  /* Markup */
  const vrow = (doc, n, latest) => `
    <div class="vrow" data-at="ver:${doc}:${n}" data-item="${doc}:${n}">
      <div class="vsum"><span class="vn">v${n}</span>
        <span class="vbody"><span class="note">${NOTES[doc][n - 1] || '메모 없음'}</span><span class="date">${stamp(DATES[doc][n - 1])}</span></span>
        ${latest ? '<span class="latest">최신</span>' : ''}</div>
      <span class="more">${ic('more')}</span>
    </div>`;
  const appRows = (k) => {
    const { doc } = APPINFO[k];
    const n = DATES[doc].length;
    return `
      <div class="dochead">이력서<span>${ic('branch')}이력서 v4에서 시작</span></div>
      <div class="fold"><div><div class="slot">${ic('plus')}새 버전으로 이력서 업데이트</div></div></div>
      ${vrow(doc, n, true)}
      ${n > 1 ? `<div class="older">이전 버전 ${n - 1}개 보기${ic('chevron')}</div>` : ''}
      <div class="fold"><div><p class="sec">포트폴리오</p><div class="slot">${ic('plus')}포트폴리오 추가…</div></div></div>
      ${APPINFO[k].cover ? `<p class="sec">자기소개서</p>
      <div class="row cl" data-at="app:cl" data-item="cl">${ic('quote')}<span class="t">문항과 답변</span><span class="more">${ic('more')}</span></div>` : ''}`;
  };
  // A cover letter card; `extra` is what the scene has typed at the end of the second answer so far.
  const count = (t) => `공백 포함 ${t.length.toLocaleString()}자 · 공백 제외 ${t.replace(/\s/g, '').length.toLocaleString()}자`;
  const card = ([q, a], n) => `
    <div class="clcard" data-card="${n}">
      <div class="clq">${ic('grip')}<span class="cln">${n}</span><span class="clt">${q}</span><span class="more">${ic('more')}</span></div>
      <div class="cla" data-at="cl:answer:${n}"><span class="ans">${a}</span><i class="caret"></i></div>
      <div class="clc">${count(a)}</div>
    </div>`;
  const lensbox = (rows, cls = '') => `<div class="lensbox ${cls}"><span class="glass"></span><div class="rows">${rows}</div><div class="lcopy"></div></div>`;
  const masterList = (doc) => {
    const n = DATES[doc].length;
    let rows = `<p class="sec">버전 ${n}개</p><div class="slot">${ic('plus')}새 버전으로 ${MASTERS[doc].title} 업데이트</div>`;
    for (let v = n; v >= 1; v--) rows += vrow(doc, v, v === n);
    return lensbox(rows);
  };

  /* Dates as Fmt writes them: "17:00" → "오후 5:00"; Fmt.deadline "11월 21일 오후 5:00", without a time the day alone. */
  const koTime = (t) => {
    const [h, m] = t.split(':').map(Number);
    return `${h < 12 ? '오전' : '오후'} ${h % 12 || 12}:${String(m).padStart(2, '0')}`;
  };
  const fmtDeadline = ([m, d, t]) => `${m}월 ${d}일${t ? ` ${t.includes(':') && !t.includes('오') ? koTime(t) : t}` : ''}`;

  /* ApplicationRow in the sidebar: the name with its role under it; at the right the status over the closing day. */
  const sbRow = (k, name) => `<div class="row arow"${APPINFO[k] ? ` data-at="row:${k}"` : ''} data-item="${k}">${appImg(k)}<span class="nm"><span class="t">${name}</span><span class="rl">${ROLES[k]}</span></span><span class="st" data-status-of="${k}"></span></div>`;
  // statusLabel over deadlineLabel (before submitting) or scheduleLabel (the step waited on), with the row's colour.
  function sbStatus(k, status) {
    const c = CAL[k] || {};
    if (status === 'preparing') {
      const day = c.always ? '상시' : c.day ? `11.${c.day}` : '';
      return { cls: c.urgency || '', html: `<span class="s1">준비 중</span>${day ? `<span class="s2">${day}</span>` : ''}` };
    }
    const waiting = (STAGES[k] || []).find(([, r]) => r === 'waiting');
    const day = waiting && waiting[2] ? `${waiting[2][0]}.${waiting[2][1]}` : '';
    return { cls: passedAStep(k) ? 'passed' : '', html: `<span class="s1">${stageLabel(k) || '제출 완료'}</span>${day ? `<span class="s2">${day}</span>` : ''}` };
  }

  /* DeadlineControl: the closing day on a full-width line under the names, tinted by how soon it closes. */
  function deadlineLine(k, status) {
    const c = CAL[k] || {};
    const left = c.day ? c.day - TODAY : null;
    const count = c.day ? (left < 0 ? '마감' : left === 0 ? '오늘' : `D-${left}`) : '';
    const tint = status === 'preparing' && left !== null && left >= 0 ? c.urgency || '' : '';
    const title = c.always ? '상시 채용' : c.day ? fmtDeadline([11, c.day, c.time]) : '마감일 추가';
    return `<div class="dcap ${tint}">${ic('cal')}<span>${title}</span>${count ? `<em>${count}</em>` : ''}</div>`;
  }

  /* ApplicationTimeline: 제출, then each selection step, then the slot for the next one, on one grey line. */
  const outcome = (title, icon, cls) => `<span class="oc ${cls}">${ic(icon)}${title}</span>`;
  const tRow = (dot, body, trail = '', cls = '') => `<div class="trow ${cls}"><span class="tmark">${dot}</span><span class="tbody">${body}</span>${trail}</div>`;
  function timeline(k, status) {
    const submitted = status === 'submitted';
    const stages = STAGES[k] || [];
    const failed = stages.findIndex(([, r]) => r === 'failed');
    const waiting = stages.findIndex(([, r]) => r === 'waiting');
    const current = submitted && waiting >= 0 && (failed < 0 || failed > waiting) ? waiting : -1;
    const sent = SUBMIT_DAYS[k];
    let html = tRow(`<i class="dot ${submitted ? 'fill' : 'ring'}"></i>`,
      `<span class="tn">제출</span>${submitted && sent ? `<small>${day(sent)}</small>` : ''}`,
      submitted ? outcome('완료', 'check', 'acc') : '<span class="solid prime" data-at="status:submit">제출하기</span>');
    stages.forEach(([name, result, date], i) => {
      if (i === current) {
        html += tRow('<i class="dot ring"></i>', `<span class="tn b">${name}</span><span class="sched">${ic(date ? 'cal' : 'plus')}${date ? fmtDeadline(date) : '일정 추가'}</span>`,
          `<span class="obtns"><span class="ob pass">${ic('check')}합격</span><span class="ob fail">${ic('xmark')}불합격</span></span>`, 'cur');
      } else if (result === 'waiting') {
        html += tRow('<i class="dot plan"></i>', `<span class="tn dim">${name}</span>`, '<span class="plan-t">예정</span>');
      } else {
        const pass = result === 'passed';
        html += tRow(`<i class="dot fill ${pass ? 'green' : 'red'}"></i>`, `<span class="tn">${name}</span>`,
          outcome(pass ? '합격' : '불합격', pass ? 'check' : 'xmark', pass ? 'green' : 'red'));
      }
    });
    // StageSuggestions.next: the likely steps after the last one; as many chips as fit, the rest in 다른 단계.
    const last = stages.length ? stages[stages.length - 1][0] : '';
    const next = !last ? '서류 전형' : last.includes('최종') ? '처우 협의' : last.includes('서류') ? '코딩 테스트' : '2차 면접';
    const asks = submitted && failed < 0 && current < 0;
    html += asks
      ? tRow('<i class="dot plus">+</i>', `<span class="tn dim">다음 단계는?</span><span class="chipb">${next}</span><span class="chipb">다른 단계</span>`)
      : tRow('<i class="dot plus">+</i>', '<span class="tn dim">다음 단계</span>');
    return `<div class="tl">${html}</div>`;
  }

  /* 친구 방 (Rooms.swift): MemberDots, the room list in the sidebar, the room's postings and the one picked. */
  function dots(keys, size) {
    const shown = keys.length > 5 ? keys.slice(0, 4) : keys;
    const more = keys.length - shown.length;
    return `<span class="mdots" style="--d:${size}px">${shown.map((p) => `<i style="--c:${PEOPLE[p].color}">${PEOPLE[p].name[0]}</i>`).join('')}${more ? `<i class="more">+${more}</i>` : ''}</span>`;
  }
  // RoomMember.addedLabel: "현우 님이 담음", "현우, 민수 님이 담음".
  const addedLabel = (keys) => `${keys.map((p) => PEOPLE[p].name).join(', ')} 님이 담음`;
  const roomDay = (dl) => (dl ? `${dl[0]}.${dl[1]}${dl[2] ? ` ${dl[2]}` : ''}` : '상시');
  const roomOf = (id) => ROOMS.find((r) => r.id === id);
  const roomSidebar = () => `
    <div class="rsb">
      <div class="rhead"><p class="sec">스터디</p>
        <div class="add">${ic('plus')}스터디 만들기</div>
        <div class="add"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.2"/><path d="M5 8h6M8.6 5.6 11 8l-2.4 2.4"/></svg>스터디 들어가기</div>
      </div>
      ${lensbox(ROOMS.map((r) => `<div class="row" data-at="room:${r.id}" data-item="${r.id}">${ic('people')}<span class="rname"><span class="t">${r.name}</span><span class="badge" data-badge="${r.id}"></span></span></div>`).join(''), 'rooms-list')}
    </div>`;
  const roomRow = (p) => `
    <div class="rrow" data-at="rp:${p.id}" data-item="${p.id}" data-post="${p.id}">
      <div class="rlt"><span class="rc">${p.company}${p.isNew ? '<i class="udot"></i>' : ''}</span><span class="rr">${p.role}</span>${dots(p.by, 18)}</div>
      <div class="rt"><span class="rd">${roomDay(p.dl)}</span><span class="solid take" data-at="take:${p.id}">가져오기</span></div>
      <div class="brought">${ic('checkCircle')}내 공고에 추가됨</div>
    </div>`;
  const roomFeed = (r) => `
    <div class="rf-top">
      <div class="rf-head"><span class="rf-ic">${ic('peopleF')}</span>
        <div class="rf-name"><b>${r.name}</b><span class="rf-mem">${dots(r.members, 16)}<span>${r.members.length}명</span>${ic('chevron')}</span></div>
        <span class="rf-leave">${ic('leave')}</span></div>
      <div class="invite"><span class="il">초대 코드</span><b>${r.code}</b><span class="sp"></span>${ic('docs')}<span class="gap"></span>${ic('share')}</div>
      <p class="sec rf-sec">친구가 담은 공고<span class="rf-ref">${ic('refresh')}</span></p>
    </div>
    ${lensbox(r.postings.map(roomRow).join(''), 'feed')}`;
  /* A saved snapshot of a posting's page: the site's bar, the role over its tags and 지원하기, then the text in sections
     beside a summary card. */
  const jobPage = (p, brand) => `
    <div class="wp" style="--b:${brand}">
      <div class="wp-nav"><span class="wp-logo">${p.company[0]}</span><b>${p.company}</b><span class="wp-tag">채용</span>
        <span class="wp-links"><span class="on">채용 공고</span><span>팀 소개</span><span>복지</span><span>FAQ</span></span></div>
      <div class="wp-hero">
        <p class="wp-crumb">채용 공고 · Engineering</p>
        <h1>${p.role}</h1>
        <div class="wp-chips"><span>백엔드</span><span>신입</span><span>정규직</span><span>서울</span></div>
      </div>
      <div class="wp-body">
        <div class="wp-main">
          <p class="wp-intro">${JOB.intro}</p>
          ${JOB.sections.map(([h, items]) => `<h2>${h}</h2><ul>${items.map((t) => `<li>${t}</li>`).join('')}</ul>`).join('')}
          <h2>채용 절차</h2>
          <div class="wp-steps">${JOB.steps.map((t, i) => `<span><i>${i + 1}</i>${t}</span>`).join('')}</div>
        </div>
        <aside class="wp-side">
          <dl><dt>직군</dt><dd>백엔드 개발</dd><dt>경력</dt><dd>신입</dd><dt>근무지</dt><dd>서울</dd><dt>마감</dt><dd>${p.dl ? fmtDeadline(p.dl) : '상시 채용'}</dd></dl>
          <span class="wp-apply">지원하기</span>
        </aside>
      </div>
    </div>`;
  // RoomPostingDetail with a saved page: who put it there over the page as the friend saved it.
  const roomDetail = (p) => `
    <p class="rd-by">${dots(p.by, 20)}<b>${addedLabel(p.by)}</b><span class="rd-host">${p.host}</span></p>
    <div class="wp-frame">${jobPage(p, p.brand)}</div>`;

  /* 에이전트 보기 (AgentSidebar, AgentRecommendationCard): the inbox as a folder with its recommendations set in under
     it, the picked one's card in the middle and its page, read when it came in, on the right. */
  const fav = (p) => (p.icon ? `<img src="${p.icon}" alt="">` : `<span class="fav" style="--c:${p.tile[0]};--t:${p.tile[1]}">${p.company[0]}</span>`);
  const recRow = (p) => `
    <div class="row arec" data-at="ar:${p.id}" data-item="${p.id}" data-rec="${p.id}">${fav(p)}
      <span class="nm"><span class="rc">${p.company}${p.isNew ? '<i class="udot"></i>' : ''}</span><span class="rl">${p.role}</span></span>
      ${p.owned ? `<span class="own">${ic('checkCircle')}</span>` : ''}
      <div class="brought">${ic('checkCircle')}내 공고에 추가됨</div>
    </div>`;
  const agentRows = () => `
    <div class="row ibx"><img src="${AGENT.icon}" alt=""><span class="rname"><span class="t">${AGENT.name}</span><span class="badge" data-abadge></span></span><span class="chev">${ic('right')}</span></div>
    ${RECS.map(recRow).join('')}`;
  const agentSidebar = () => `
    <div class="asb">
      <div class="rhead"><p class="sec ahd">AI 에이전트<span class="rf-ref">${ic('refresh')}</span></p>
        <div class="add tint">${ic('plus')}에이전트 추천함 추가</div>
      </div>
      ${lensbox(agentRows(), 'agents-list')}
    </div>`;
  const recCard = (p) => `
    <div class="ac-in">
      <h3>${p.company}</h3>
      <p class="ac-role">${p.role}</p>
      <div class="ac-meta">
        <span class="ac-link">${ic('link')}${p.host}</span>
        <span><img src="${AGENT.icon}" alt="">${AGENT.name} 추천 · 오늘</span>
        ${p.owned ? `<span class="ac-own">${ic('checkCircle')}이미 추가한 공고예요</span>` : ''}
        ${p.dl ? `<span>${ic('cal')}${fmtDeadline(p.dl)} 마감</span>` : ''}
      </div>
      <div class="ac-btns">${p.owned
        ? '<span class="solid prime">내 공고 보기</span><span class="solid">그래도 가져오기</span>'
        : '<span class="solid prime" data-at="agent:take">가져오기</span>'}<span class="solid">버리기</span></div>
    </div>`;
  const recPage = (p) => `<div class="wp-frame">${jobPage(p, p.tile[0] === '#ffcd00' ? '#191919' : p.tile[0])}</div>`;

  /* The calendar (CalendarScreen): chips on closing days, what closes next on the right. */
  const appName = (k) => APPS.find(([key]) => key === k)[1];
  const submitted = (k) => APPS.find(([key]) => key === k)[2] !== 'preparing';
  // DeadlineChip: urgent red, soon orange, submitted grey with a check; a time when it closes before 23:59.
  const chip = (k) => {
    const c = CAL[k];
    const cls = submitted(k) ? 'done' : c.urgency || '';
    const tail = submitted(k) ? ic('check') : c.time ? `<span class="tm">${c.time}</span>` : '';
    return `<span class="chip ${cls}" data-at="chip:${k}" data-chip="${k}">${appImg(k)}<span class="cn">${appName(k)}</span>${tail}</span>`;
  };
  // "오후 2:00" → "14:00", as Fmt.clock writes a step's time on its chip.
  const clock = (t) => {
    const [, half, h, m] = t.match(/(오전|오후) (\d+):(\d+)/);
    return `${String((+h % 12) + (half === '오후' ? 12 : 0)).padStart(2, '0')}:${m}`;
  };
  // The dated steps of submitted postings, as CalendarMonths.steps lists them.
  const STEPS = Object.entries(STAGES).flatMap(([k, st]) => st.map(([name, result, date], i) => ({ k, i, name, result, date })).filter((step) => step.date));
  // StageChip: green with the time; passed, checked; failed, grey and struck through.
  const stageChip = ({ k, i, name, result, date }) => {
    const tail = result === 'passed' ? ic('check') : result === 'failed' ? '' : date[2] ? `<span class="tm">${clock(date[2])}</span>` : '';
    return `<span class="chip stage ${result}" data-at="step:${k}:${i}" data-chip="${k}">${appImg(k)}<span class="cn">${appName(k)} ${name}</span>${tail}</span>`;
  };
  const dayCell = (d) => {
    if (!d) return '<div class="cday blank"></div>';
    const chips = Object.keys(CAL).filter((k) => CAL[k].day === d).map(chip).join('')
      + STEPS.filter((st) => st.date[1] === d).map(stageChip).join('');
    const cls = d === TODAY ? ' today' : d < TODAY ? ' past' : '';
    return `<div class="cday${cls}"><span class="dn">${d}</span>${chips}</div>`;
  };
  const calWeeks = () => {
    let html = '';
    for (let w = 0; w * 7 < MONTH_DAYS; w++) {
      let days = '';
      for (let c = 1; c <= 7; c++) { const d = w * 7 + c; days += dayCell(d <= MONTH_DAYS ? d : 0); }
      html += `<div class="cweek">${days}</div>`;
    }
    return html;
  };
  // ApplicationRow with .dDay: the name in its urgency colour, "D-1" at the right.
  const upRow = (k, dday = true) => {
    const c = CAL[k];
    const tail = dday ? `<span class="dd">D-${c.day - TODAY}</span>` : '';
    return `<div class="row up ${c.urgency || ''}" data-at="up:${k}"><img src="assets/app/${k}.png" alt=""><span class="t">${appName(k)}</span>${tail}</div>`;
  };
  // UpcomingDeadlines: the open postings by closing day, then those open until filled pinned below a line.
  // A step waited on: the company, the step in green, D-n in green.
  const stepRow = ({ k, name, date }) => `<div class="row up step">${appImg(k)}<span class="t">${appName(k)} <em>${name}</em></span><span class="dd">D-${date[1] - TODAY}</span></div>`;
  const upcoming = () => {
    const open = Object.keys(CAL).filter((k) => !submitted(k));
    const dated = open.filter((k) => CAL[k].day).sort((a, b) => CAL[a].day - CAL[b].day);
    const steps = STEPS.filter((st) => st.result === 'waiting' && st.date[1] >= TODAY);
    const days = [...new Set([...dated.map((k) => CAL[k].day), ...steps.map((st) => st.date[1])])].sort((a, b) => a - b);
    return `<div class="cp-up"><p class="cp-h">다가오는 일정</p>
        ${days.map((d) => `<p class="cp-day">${weekday(d)}</p>${dated.filter((k) => CAL[k].day === d).map((k) => upRow(k)).join('')}${steps.filter((st) => st.date[1] === d).map(stepRow).join('')}`).join('')}</div>
      <div class="cp-low"><p class="cp-h">상시 채용</p>${open.filter((k) => CAL[k].always).map((k) => upRow(k, false)).join('')}</div>`;
  };
  // PostingPanel: back to the list, the posting's head, then its documents as short rows.
  // PostingPanel: back to the list, the posting's head, then its documents as short rows. A submitted posting is
  // locked: its add slots are gone and its timeline shows where the selection stands.
  const postPanel = (k, status) => {
    const c = CAL[k];
    const open = status === 'preparing';
    const [n, note, md] = c.resume || [1, `이력서 v4에서 ${appName(k)} 공고에 맞춤`, SUBMIT_DAYS[k]];
    return `<div class="cp-back">${ic('left')}다가오는 일정</div>
      <div class="ahead" data-status="${status}">
        <div class="aname">${appImg(k)}<div><b>${appName(k)}</b><span>${c.role || ROLES[k]}</span></div></div>
        ${deadlineLine(k, status)}
        ${timeline(k, status)}
      </div>
      <p class="sec">공고</p>
      <div class="row jd">${ic('page')}<span class="t">공고 내용</span></div>
      <p class="sec">이력서</p>
      <div class="vrow"><div class="vsum"><span class="vn">v${n}</span><span class="vbody"><span class="note">${note}</span><span class="date">${stamp(md)}</span></span></div></div>
      ${open ? `<p class="sec">포트폴리오</p><div class="slot">${ic('plus')}포트폴리오 추가</div>` : ''}
      ${c.cover ? `<p class="sec">자기소개서</p><div class="row cl">${ic('quote')}<span class="t">문항과 답변</span></div>`
        : open ? `<p class="sec">자기소개서</p><div class="slot">${ic('plus')}자기소개서 추가</div>` : ''}`;
  };

  frame.innerHTML = `
  <div class="app" data-kind="none" data-comparing="false" data-mode="split">
    <aside class="sb">
      <div class="lib">
      ${lensbox(`
        <p class="sec">내 문서</p>
        <div class="add">${ic('plus')}문서 추가</div>
        ${Object.entries(MASTERS).map(([k, m]) => `<div class="row" data-at="row:${k}" data-item="${k}">${ic(m.icon)}<span class="t">${m.title}</span><span class="meta">v${DATES[k].length}</span></div>`).join('')}
        <p class="sec gap order-row">공고<span class="order">내가 정한 순서${ic('sort')}</span></p>
        <div class="add" data-at="sb:addApp">${ic('plus')}공고 추가</div>
        ${APPS.map(([k, name]) => {
          const row = sbRow(k, name);
          return k === NEW_APP ? `<div class="grow"><div>${row}</div></div>` : row;
        }).join('')}`)}
      <span class="trash">${ic('trash')}</span>
      </div>
      ${roomSidebar()}
      ${agentSidebar()}
    </aside>

    <section class="detail">
      <div class="dview empty"><svg viewBox="0 0 16 13" aria-hidden="true"><rect x=".8" y=".8" width="14.4" height="11.4" rx="2.4"/><path d="M5.6.8v11.4M2.6 3.6h1.4M2.6 5.6h1.4M2.6 7.6h1.4"/></svg><p>왼쪽에서 문서나 공고를 골라 주세요</p></div>
      <div class="dview doc backdrop"><div class="paper">
        ${['resume', 'portfolio', 'tailored', 'daangn'].flatMap((d) => DATES[d].map((_, i) => `<iframe data-doc="${d}:${i + 1}" data-src="${DOCS}${d}/v${i + 1}/index.html" tabindex="-1" aria-hidden="true" title=""></iframe>`)).join('')}
      </div></div>
      <div class="dview cover"><div class="cards">${COVER.map((c, i) => card(c, i + 1)).join('')}</div><span class="cl-add">${ic('plus')}</span></div>
      <div class="dview posting" data-at="post:scroll:560"><img src="assets/app/posting.png" alt="" width="838" height="2000" loading="lazy"></div>
      <div class="dview cmp">
        <div class="split">
          <div class="cpane" style="left:0"><div class="phead cmp-old-head"></div><div class="backdrop"></div><div class="paper"><iframe class="on cmp-old" data-src="${DOCS}tailored/v1/index.html" tabindex="-1" aria-hidden="true" title=""></iframe></div></div>
          <div class="cpane"><div class="phead cmp-new-head"></div><div class="backdrop"></div><div class="paper"><iframe class="on cmp-new" data-src="${DOCS}tailored/diff.html" tabindex="-1" aria-hidden="true" title=""></iframe></div></div>
        </div>
        <div class="inline">
          <div class="cpane"><div class="backdrop"></div><div class="paper"><iframe class="on cmp-new" data-src="${DOCS}tailored/diff.html" tabindex="-1" aria-hidden="true" title=""></iframe></div></div>
        </div>
        <div class="bbar"><span class="cmp-range"></span><span class="counts"><span><b class="sw i">가</b><em data-count="ins"></em></span><span><b class="sw d">가</b><em data-count="del"></em></span></span></div>
      </div>
      <div class="prep"><span class="orb"></span>바뀐 곳을 찾는 중…</div>
    </section>

    <section class="col">
      <div class="cview master"></div>
      <div class="cview application" data-status="preparing">
        ${lensbox(`
          <div class="ahead">
            <div class="aname"><img src="assets/app/webtoon.png" alt=""><div><b></b><span></span></div></div>
            <div class="course"></div>
          </div>
          <p class="sec">공고</p>
          <div class="row jd" data-at="app:jd" data-item="jd">${ic('page')}<span class="t">공고 내용</span><span class="host"></span></div>`, 'pinned')}
        ${lensbox('', 'list')}
      </div>
    </section>

    <section class="cal">
      <div class="cal-main">
        <div class="cal-head">
          <span class="cal-title"><span class="y">2026</span><b>11월</b>${ic('chevron')}</span>
          <span class="cal-nav"><span class="cbtn">${ic('left')}</span><span class="cbtn">${ic('right')}</span></span>
        </div>
        <div class="cal-always"><span class="lbl">상시</span>${Object.keys(CAL).filter((k) => CAL[k].always).map(chip).join('')}</div>
        <div class="cal-wd">${WEEKDAYS.map((w) => `<span>${w}</span>`).join('')}</div>
        <div class="cal-grid"><div class="cal-mt">11월</div>${calWeeks()}</div>
        <span class="cal-add">${ic('plus')}</span>
      </div>
      <aside class="cpanel"><div class="cp list">${upcoming()}</div><div class="cp post"></div></aside>
    </section>

    <section class="rooms">
      <div class="rfeed"></div>
      <div class="rdet"></div>
    </section>

    <section class="agents">
      <div class="acol"></div>
      <div class="apage"></div>
    </section>

    <span class="lights"><i></i><i></i><i></i></span>
    <span class="sbtog">${ic('sidebar')}</span>
    <div class="wsw"><span class="plate"></span>
      <span class="seg" data-at="sw:docs"><span class="o">${ic('docs')}</span><span class="f">${ic('docsF')}</span></span>
      <span class="seg" data-at="sw:rooms"><span class="o">${ic('people')}</span><span class="f">${ic('peopleF')}</span><i class="news"></i></span>
      <span class="seg" data-at="sw:agents"><span class="o">${agentGlyph(false)}</span><span class="f">${agentGlyph(true)}</span><i class="news anews"></i></span>
      <span class="seg" data-at="sw:calendar"><span class="o">${ic('cal')}</span><span class="f">${ic('calF')}</span></span>
    </div>

    <header class="tb">
      <div class="tb-lead"><div class="tb-title"><b></b><span></span></div></div>
      <div class="tb-trail">
        <div class="cap base-cap" hidden><span class="btn-in base"><span class="cmp-base">기준: v1</span>${ic('chevron')}</span></div>
        <div class="picker" hidden><span class="plens"></span><span class="btn-in" data-at="tb:split" data-mode="split">나란히</span><span class="btn-in" data-at="tb:inline" data-mode="inline">한 화면</span></div>
        <div class="cap cmp-cap" hidden>
          <span class="btn-in toggle" data-at="tb:compare">${ic('split')}<span class="label"><span style="visibility:hidden">이전 버전과 비교</span></span></span>
        </div>
        <div class="cap pdf-cap" hidden><span class="btn-in">${ic('pdf')}PDF로 저장</span></div>
        <div class="cap finder-cap" hidden><span class="btn-in">${ic('folder')}Finder에서 보기</span></div>
        <div class="cap web-cap" hidden><span class="btn-in">${ic('open')}브라우저에서 열기</span></div>
      </div>
    </header>

    <div class="sheet-dim"></div>
    <div class="sheet">
      <p class="sh-title">공고 추가</p>
      <div class="sform"></div>
      <div class="sbar"><span class="sh-lead"></span><span class="sbtn" data-at="sheet:cancel">취소</span><span class="sbtn prime"></span></div>
    </div>

    <span class="pointer"><svg viewBox="0 0 26 26" aria-hidden="true" style="stroke:none"><path d="M5 2.5v18.2l4.4-4.3 2.9 6.6 3-1.3-2.9-6.5h6.2z" fill="#000" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg><i></i></span>
  </div>`;

  const app = frame.querySelector('.app');
  const $ = (sel, root = app) => root.querySelector(sel);
  const $$ = (sel, root = app) => [...root.querySelectorAll(sel)];
  const pointer = $('.pointer');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  /* State: what the window shows. `act` is every control the demo (or a visitor) can press. */
  const INITIAL = {
    sel: null, ver: { resume: 4, portfolio: 3 }, item: 'jd', comparing: false, mode: 'split',
    added: false, sheet: null, postY: 0, typed: '', writing: false, view: 'docs', calSel: null,
    status: Object.fromEntries(APPS.map(([k, , s]) => [k, s])),
    room: 'study', rp: null, seen: [], taken: [],
    ar: null, aSeen: [], aTaken: [],
  };
  const clone = (s) => JSON.parse(JSON.stringify(s));
  let state = clone(INITIAL);

  function act(s, at) {
    const [kind, a, b] = at.split(':');
    if (kind === 'row') { s.view = 'docs'; s.sel = a; s.comparing = false; s.postY = 0; s.writing = false; if (APPINFO[a]) s.item = DATES[APPINFO[a].doc].length; } // an application opens on its latest resume; 공고 내용 shows the posting
    if (kind === 'ver' && MASTERS[a]) s.ver[a] = +b;
    else if (kind === 'ver') s.item = +b;
    if (kind === 'app' && (a === 'cl' ? APPINFO[s.sel]?.cover : !APPINFO[s.sel]?.noPosting)) { s.item = a; s.postY = 0; s.writing = false; }
    if (kind === 'cl' && a === 'answer' && s.item === 'cl') { s.writing = true; s.typed = CL_TYPED; }
    if (at === 'sb:addApp' && !s.added) s.sheet = { phase: 'input', url: '' };
    // NewApplicationSheet: 불러오기 loads, then 공고 추가 adds it and selects it. 취소 while loading goes back to the URL.
    if (kind === 'sheet' && s.sheet) {
      const sh = s.sheet;
      if (a === 'cancel') { if (sh.phase === 'loading') sh.phase = 'input'; else s.sheet = null; }
      else if (a === 'url' && sh.phase === 'input') sh.url = POSTING_URL;
      else if (a === 'load' && sh.url && sh.phase === 'input') sh.phase = 'loading';
      else if (a === 'loaded' && sh.phase === 'loading') sh.phase = 'loaded';
      else if (a === 'add' && sh.phase !== 'input') Object.assign(s, { sheet: null, added: true, sel: NEW_APP, comparing: false, item: 'jd', postY: 0 });
    }
    if (kind === 'post' && b) s.postY = +b;
    // Only the NAVER WEBTOON resume has an earlier version to compare with.
    if (at === 'tb:compare' && compareKey(s)) s.comparing = !s.comparing;
    if (at === 'tb:split' || at === 'tb:inline') s.mode = a;
    if (at === 'status:submit' && APPINFO[s.sel]) s.status[s.sel] = s.status[s.sel] === 'preparing' ? 'submitted' : 'preparing';
    // WorkspaceSwitch: the calendar opens on what closes next. A chip or a row shows that posting in the panel.
    if (kind === 'sw') { s.view = a; s.calSel = null; s.comparing = false; }
    if ((kind === 'chip' || kind === 'up' || kind === 'step') && s.view === 'calendar') s.calSel = a;
    if (at === 'cal:back') s.calSel = null;
    // RoomFeed: a posting shown is seen; 가져오기 moves the pick to the one under it (above, at the end) first.
    if (kind === 'room') { s.room = a; s.rp = null; }
    if (kind === 'rp' && s.view === 'rooms') s.rp = a;
    if (kind === 'take' && s.view === 'rooms' && !s.taken.includes(a)) {
      const left = roomOf(s.room).postings.filter((p) => !s.taken.includes(p.id));
      const i = left.findIndex((p) => p.id === a);
      if ((s.rp ?? left[0]?.id) === a) s.rp = (left[i + 1] || left[i - 1] || {}).id ?? null;
      s.taken.push(a);
    }
    if (s.view === 'rooms') {
      const pick = s.rp ?? roomOf(s.room).postings.find((p) => !s.taken.includes(p.id))?.id;
      if (pick && !s.seen.includes(pick)) s.seen.push(pick);
    }
    // 에이전트 보기: as a room's feed, 가져오기 moves the pick to the one under it first, and a shown one is seen.
    if (kind === 'ar' && s.view === 'agents') s.ar = a;
    if (at === 'agent:take' && s.view === 'agents') {
      const left = RECS.filter((p) => !s.aTaken.includes(p.id));
      const i = left.findIndex((p) => p.id === (s.ar ?? left[0]?.id));
      if (i >= 0) {
        s.ar = (left[i + 1] || left[i - 1] || {}).id ?? null;
        s.aTaken.push(left[i].id);
      }
    }
    if (s.view === 'agents') {
      const pick = s.ar ?? RECS.find((p) => !s.aTaken.includes(p.id))?.id;
      if (pick && !s.aSeen.includes(pick)) s.aSeen.push(pick);
    }
    return s;
  }
  const startOf = (i) => SHOWCASE.scenes.slice(0, i).flatMap((sc) => sc.steps).reduce((s, st) => act(s, st.at), clone(INITIAL));

  /* Lens: one glass surface per list, plus an accent copy of the rows cut to the same rect. */
  function copyRows(box) {
    const copy = box.querySelector('.lcopy');
    const rows = box.querySelector('.rows').cloneNode(true);
    rows.querySelectorAll('[data-at]').forEach((el) => el.removeAttribute('data-at'));
    copy.replaceChildren(rows);
  }
  function placeLens(box, target, instant) {
    if (!target) { box.classList.remove('on'); return; }
    const rows = box.querySelector('.rows');
    const x = target.offsetLeft + rows.offsetLeft;
    const y = target.offsetTop + rows.offsetTop;
    const w = target.offsetWidth;
    const h = target.offsetHeight;
    const set = () => Object.entries({ x, y, w, h, ct: y, cl: x, cr: box.offsetWidth - x - w, cb: box.offsetHeight - y - h })
      .forEach(([k, v]) => box.style.setProperty('--' + k, v + 'px'));
    if (!box.classList.contains('on') || instant) {
      // A first selection settles in on its row, growing from 0.9 with the glass, instead of sliding in from elsewhere.
      box.classList.remove('on');
      const parts = [box.querySelector('.glass'), box.querySelector('.lcopy')];
      parts.forEach((p) => { p.style.transition = 'none'; });
      set();
      void box.offsetWidth;
      parts.forEach((p) => { p.style.transition = ''; });
      if (instant) parts.forEach((p) => { p.style.transition = 'none'; });
      box.classList.add('on');
      if (instant) { void box.offsetWidth; parts.forEach((p) => { p.style.transition = ''; }); }
    } else {
      set();
    }
  }

  /* RisingLetters: new words rise letter by letter out of a blur; the old ones fade at once. */
  function rise(host, text) {
    const old = host.querySelector('.rise:not(.out)');
    if (old && old.dataset.t === text) return;
    if (old) { old.classList.add('out'); setTimeout(() => old.remove(), 100); }
    const span = document.createElement('span');
    span.className = 'rise';
    span.dataset.t = text;
    [...text].forEach((ch, i) => { const c = document.createElement('i'); c.style.setProperty('--i', i); c.textContent = ch; span.append(c); });
    host.append(span);
  }

  /* Render: apply `state` to the window. `instant` jumps without motion. */
  let shown = { kind: null, doc: null, app: null, comparing: false, dw: null, cmp: null };
  let timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  function geometry(layoutComparing) {
    const lead = layoutComparing ? 0 : 282;
    const colShown = state.sel && !layoutComparing;
    const dx = lead + (colShown ? 300 : 0);
    app.dataset.comparing = String(layoutComparing);
    // The title: past the sidebar's edge, or beside the sidebar button once the sidebar is gone.
    app.style.setProperty('--lead', (layoutComparing ? TITLE_BESIDE_BUTTON : lead + TITLE_INSET) + 'px');
    app.style.setProperty('--cx', lead + 'px');
    app.style.setProperty('--dx', dx + 'px');
    const dw = 1512 - dx;
    // The document resizes once, not on every frame; only its position moves. Shrinking waits for the slide.
    // Width moves with the panel on the same curve, so the right edge stays put instead of snapping 0.5s later.
    app.style.setProperty('--dw', dw + 'px');
    shown.dw = dw;
  }

  function render(instant = false) {
    timers.forEach(clearTimeout);
    timers = [];
    if (instant || reduce.matches) app.classList.add('instant');
    const s = state;
    const kind = !s.sel ? 'none' : MASTERS[s.sel] ? 'master' : 'app';
    app.dataset.kind = kind;
    app.dataset.mode = s.mode;

    // Sidebar
    APPS.forEach(([k]) => {
      const { cls, html } = sbStatus(k, s.status[k]);
      const st = $(`.sb .lib .rows [data-status-of="${k}"]`);
      st.innerHTML = html;
      st.closest('.row').className = `row arow ${cls}`;
    });
    const sbBox = $('.sb .lib .lensbox');
    $('.sb .lib .rows .grow').classList.toggle('on', s.added);
    const placeSb = () => { copyRows(sbBox); placeLens(sbBox, s.sel && $(`.sb .lib .rows [data-item="${s.sel}"]`), instant); };
    // A new row opens first (`state`), then the lens slides to it.
    if (s.added && !shown.added && !instant && !reduce.matches) later(placeSb, 320);
    else placeSb();
    shown.added = s.added;

    // Version column
    if (kind === 'master' && shown.doc !== s.sel) {
      $('.cview.master').innerHTML = masterList(s.sel);
      shown.doc = s.sel;
    }
    const appView = $('.cview.application');
    const info = APPINFO[s.sel];
    if (info && shown.app !== s.sel) {
      $('.aname img', appView).src = `assets/app/${s.sel}.png`;
      $('.aname b', appView).textContent = info.name;
      $('.aname span', appView).textContent = info.role;
      $('.host', appView).textContent = info.host;
      $('.list .rows', appView).innerHTML = appRows(s.sel);
      shown.app = s.sel;
    }
    if (info) {
      appView.dataset.status = s.status[s.sel];
      // ApplicationHeader: the closing day's line, then the timeline (ApplicationTimeline).
      $('.course', appView).innerHTML = deadlineLine(s.sel, s.status[s.sel]) + timeline(s.sel, s.status[s.sel]);
    }
    let docKey = null;
    if (kind === 'master') {
      const box = $('.cview.master .lensbox');
      copyRows(box);
      placeLens(box, $(`.rows [data-item="${s.sel}:${s.ver[s.sel]}"]`, box), instant || shown.kind !== 'master');
      docKey = `${s.sel}:${s.ver[s.sel]}`;
    }
    if (kind === 'app') {
      const [pinned, list] = $$('.lensbox', appView);
      [pinned, list].forEach(copyRows);
      const fresh = instant || shown.kind !== 'app' || shown.lensApp !== s.sel;
      shown.lensApp = s.sel;
      // A lens covers only its own rows: moving between the pinned and the scrolling rows makes it appear anew.
      placeLens(pinned, s.item === 'jd' ? $('.rows [data-item="jd"]', pinned) : null, fresh);
      const row = s.item === 'jd' ? null : s.item === 'cl' ? '[data-item="cl"]' : `[data-item="${info.doc}:${s.item}"]`;
      const pick = () => placeLens(list, row && $('.rows ' + row, list), fresh);
      pick();
      later(pick, 300); // the add slots fold away when submitted, and the row moves up
      if (typeof s.item === 'number') docKey = `${info.doc}:${s.item}`;
    }
    $$('.paper iframe[data-doc]').forEach((f) => f.classList.toggle('on', f.dataset.doc === docKey));

    // Detail views
    const view = kind === 'none' ? 'empty' : docKey ? 'doc' : s.item === 'cl' ? 'cover' : 'posting';
    ['empty', 'doc', 'cover', 'posting'].forEach((v) => $('.dview.' + v).classList.toggle('on', v === view));
    renderCover();
    $('.dview.cmp').classList.toggle('on', s.comparing);
    const ck = compareKey(s);
    if (ck && shown.cmp !== ck) {
      const c = COMPARE[ck];
      $('.cmp-old').src = DOCS + c.old;
      $$('.cmp-new').forEach((f) => { f.src = DOCS + c.diff; });
      $('.cmp-old-head').textContent = `이전 버전 · v${c.from} · ${day(DATES[c.doc][c.from - 1])}`;
      $('.cmp-new-head').textContent = `선택한 버전 · v${c.to} · ${day(DATES[c.doc][c.to - 1])}`;
      $('.cmp-range').textContent = `v${c.from} → v${c.to}`;
      $('.cmp-base').textContent = `기준: v${c.from}`;
      Object.assign(diffCount, { ins: c.ins, del: c.del });
      counts();
      shown.cmp = ck;
    }
    app.style.setProperty('--py', s.postY);
    renderCalendar();
    // Before the rooms, which note the view shown last.
    renderAgents(instant);
    renderRooms(instant);
    renderSheet();
    if (s.sheet?.phase === 'loading') later(() => { state = act(state, 'sheet:loaded'); render(); }, SHOWCASE.load);

    // Toolbar
    // In 방 보기 the bar's title is the room's name and its subtitle the head count.
    const room = roomOf(s.room);
    const inRooms = s.view === 'rooms';
    // In 에이전트 보기 it is "AI 에이전트" over how many recommendations wait (`librarySubtitle`).
    const inAgents = s.view === 'agents';
    const waiting = RECS.filter((p) => !s.aTaken.includes(p.id)).length;
    app.dataset.titled = String(inRooms || inAgents || kind !== 'none');
    const title = inRooms ? room.name : inAgents ? 'AI 에이전트' : kind === 'master' ? MASTERS[s.sel].title : kind === 'app' ? info.name : 'Folio';
    const sub = inRooms ? `${room.members.length}명` : inAgents ? (waiting ? `추천 ${waiting}개` : '') : kind === 'master' ? `v${s.ver[s.sel]} · ${fullDay(DATES[s.sel][s.ver[s.sel] - 1])}` : kind === 'app' ? info.role : '';
    $('.tb-title b').textContent = title;
    $('.tb-title span').textContent = sub;
    $('.base-cap').hidden = !s.comparing;
    $('.picker').hidden = !s.comparing;
    const toggle = $('.toggle');
    // Letters rise only when the words change. A button that appears (or comes back, which restarts CSS
    // animations) shows its words at once.
    const appearing = $('.cmp-cap').hidden && view === 'doc';
    $('.cmp-cap').hidden = view !== 'doc';
    $('.pdf-cap').hidden = view !== 'doc';
    $('.web-cap').hidden = view !== 'posting';
    $('.finder-cap').hidden = view !== 'cover';
    toggle.classList.toggle('on', s.comparing);
    toggle.classList.toggle('off', view === 'doc' && !canCompare(s));
    rise($('.label', toggle), s.comparing ? '비교 끄기' : '이전 버전과 비교');
    if (appearing) $$('.rise', toggle).forEach((r) => r.classList.add('settled'));
    if (s.comparing) {
      const on = $(`.picker [data-mode="${s.mode}"]`);
      $$('.picker .btn-in').forEach((b) => b.classList.toggle('on', b === on));
      $('.picker').style.setProperty('--px', on.offsetLeft + 'px');
      $('.picker').style.setProperty('--pw', on.offsetWidth + 'px');
    }

    // Comparing: the toolbar changes now; the orb covers the page, then the panels slide away and it lifts.
    const prep = $('.prep');
    if (s.comparing && !shown.comparing && !instant && !reduce.matches) {
      prep.classList.add('on');
      geometry(false);
      later(() => geometry(true), 450);
      later(() => prep.classList.remove('on'), 450 + 340);
    } else {
      prep.classList.remove('on');
      geometry(s.comparing);
    }

    shown.kind = kind;
    shown.comparing = s.comparing;
    if (app.classList.contains('instant')) { void app.offsetWidth; app.classList.remove('instant'); }
  }

  /* The calendar: which view is up, the ringed chip, and the panel's list or posting crossfading. */
  function renderCalendar() {
    const s = state;
    app.dataset.view = s.view;
    $$('.chip').forEach((c) => c.classList.toggle('sel', c.dataset.chip === s.calSel));
    const post = $('.cp.post');
    if (s.calSel && shown.calSel !== s.calSel) {
      // From one posting to another the new one fades in over the same place (`state`).
      post.innerHTML = `<div class="cp-in">${postPanel(s.calSel, s.status[s.calSel])}</div>`;
    }
    shown.calSel = s.calSel;
    $('.cp.list').classList.toggle('on', !s.calSel);
    post.classList.toggle('on', !!s.calSel);
  }

  /* 방 보기: the sidebar's rooms, the room's postings with the picked one under the lens, its text on the right.
     A posting brought in turns green from the left, then is wiped off from the left and leaves (`wipe`, roomImportLeave). */
  const IMPORT_LEAVE = 1200;
  const WIPE = 450;
  function renderRooms(instant) {
    const s = state;
    const room = roomOf(s.room);
    const left = room.postings.filter((p) => !s.taken.includes(p.id));
    const pick = left.find((p) => p.id === s.rp) || left[0];
    // The switch's dot: postings not yet brought in, while another view is up.
    $('.wsw .news').classList.toggle('on', s.view !== 'rooms' && left.length > 0);
    ROOMS.forEach((r) => {
      const unseen = r.postings.filter((p) => p.isNew && !s.seen.includes(p.id) && !s.taken.includes(p.id)).length;
      $$(`[data-badge="${r.id}"]`).forEach((b) => { b.textContent = unseen > 99 ? '99+' : unseen || ''; });
    });
    const sideBox = $('.rsb .lensbox');
    copyRows(sideBox);
    placeLens(sideBox, $(`.rsb .rows [data-item="${s.room}"]`), instant || shown.view !== 'rooms');

    const feed = $('.rfeed');
    // A scene played again starts with the postings back in the room: the list is drawn anew.
    if (shown.room !== s.room || (shown.taken || []).some((id) => !s.taken.includes(id))) {
      feed.innerHTML = roomFeed(room);
      shown.room = s.room;
      shown.taken = [];
    }
    room.postings.forEach((p) => {
      if (shown.taken.includes(p.id) || !s.taken.includes(p.id)) return;
      const row = $(`.rows [data-post="${p.id}"]`, feed);
      if (instant || reduce.matches) { row.classList.add('gone', 'flat'); return; }
      row.classList.add('taking');
      later(() => row.classList.add('gone'), IMPORT_LEAVE);
      later(() => { row.classList.add('flat'); placeFeed(true); }, IMPORT_LEAVE + WIPE);
    });
    shown.taken = [...s.taken];
    const box = $('.lensbox', feed);
    const placeFeed = (follow = false) => {
      // A posting opened loses its red dot.
      $$('.rows .rrow', box).forEach((r) => r.classList.toggle('seen', s.seen.includes(r.dataset.post)));
      copyRows(box);
      placeLens(box, pick && $(`.rows [data-post="${pick.id}"]`, box), !follow && (instant || shown.view !== 'rooms'));
    };
    placeFeed();
    const det = $('.rdet');
    if (pick && shown.rp !== pick.id) det.innerHTML = `<div class="rd-wrap">${roomDetail(pick)}</div>`;
    shown.rp = pick?.id;
    shown.view = s.view;
  }

  /* 에이전트 보기: the inbox's rows with the picked one under the lens, its card and page. A recommendation brought in
     leaves its row as a room's posting does. */
  function renderAgents(instant) {
    const s = state;
    const left = RECS.filter((p) => !s.aTaken.includes(p.id));
    const pick = left.find((p) => p.id === s.ar) || left[0];
    const unseen = left.filter((p) => p.isNew && !s.aSeen.includes(p.id)).length;
    $('.wsw .anews').classList.toggle('on', s.view !== 'agents' && unseen > 0);
    const box = $('.asb .lensbox');
    // A scene played again starts with the recommendations back in the inbox: the rows are drawn anew.
    if ((shown.aTaken || []).some((id) => !s.aTaken.includes(id))) {
      $('.rows', box).innerHTML = agentRows();
      shown.aTaken = [];
    }
    $('[data-abadge]', box).textContent = unseen || '';
    RECS.forEach((p) => {
      if ((shown.aTaken || []).includes(p.id) || !s.aTaken.includes(p.id)) return;
      const row = $(`.rows [data-rec="${p.id}"]`, box);
      if (instant || reduce.matches) { row.classList.add('gone', 'flat'); return; }
      row.classList.add('taking');
      later(() => row.classList.add('gone'), IMPORT_LEAVE);
      later(() => { row.classList.add('flat'); place(true); }, IMPORT_LEAVE + WIPE);
    });
    shown.aTaken = [...s.aTaken];
    const place = (follow = false) => {
      $$('.rows .arec', box).forEach((r) => r.classList.toggle('seen', s.aSeen.includes(r.dataset.rec)));
      copyRows(box);
      placeLens(box, pick && $(`.rows [data-rec="${pick.id}"]`, box), !follow && (instant || shown.view !== 'agents'));
    };
    place();
    if (shown.ar !== pick?.id) {
      $('.acol').innerHTML = pick ? `<div class="rd-wrap">${recCard(pick)}</div>` : '';
      $('.apage').innerHTML = pick ? `<div class="rd-wrap">${recPage(pick)}</div>` : '';
    }
    shown.ar = pick?.id;
  }

  /* The cover letter: only the second answer and its count change while the scene types. */
  function renderCover() {
    const cardEl = $('.clcard[data-card="2"]');
    const text = COVER[1][1] + state.typed;
    $('.ans', cardEl).textContent = text;
    $('.clc', cardEl).textContent = count(text);
    cardEl.classList.toggle('writing', state.writing);
  }

  /* The 공고 추가 sheet (NewApplicationSheet): only the URL text changes while typing. */
  const field = (label, value, cls = '') => `<div class="frow"><span class="flabel">${label}</span><span class="field ${cls}">${value}</span></div>`;
  function renderSheet() {
    const sh = state.sheet;
    app.classList.toggle('sheeted', !!sh);
    if (!sh) return; // the closing sheet keeps its last contents while it fades
    if (shown.phase !== sh.phase) {
      const loaded = sh.phase === 'loaded';
      $('.sform').innerHTML = loaded
        ? `<div class="fsec"><div class="pcard"><img src="assets/app/webtoon.png" alt=""><div><b>${PAGE.title}</b><span>${APPINFO.webtoon.host}</span></div></div></div>
           <div class="fsec">${field('회사', APPINFO.webtoon.name)}${field('직무', APPINFO.webtoon.role)}</div>
           <p class="ffoot">공고 내용 ${PAGE.chars}자를 저장해요.</p>`
        : `<div class="fsec">${field(`${ic('link')}공고 주소`, '<span class="url-val"></span><i class="caret"></i>', 'url')}</div>
           <div class="ffoot"><p>지금 보이는 공고 내용을 저장해요. 웹페이지가 바뀌어도 남아요.</p>
           ${sh.phase === 'loading' ? '<p class="busy"><span class="spin"></span>공고를 불러오는 중…</p>' : ''}</div>`;
      $('.sh-lead').textContent = { input: '직접 입력하기', loading: '', loaded: '주소 다시 입력' }[sh.phase];
      $('.sheet').dataset.phase = sh.phase;
      shown.phase = sh.phase;
    }
    const url = $('.url-val');
    if (url) url.textContent = sh.url;
    const prime = $('.sbtn.prime');
    prime.textContent = sh.phase === 'loaded' ? '공고 추가' : '불러오기';
    prime.dataset.at = sh.phase === 'loaded' ? 'sheet:add' : 'sheet:load';
    prime.classList.toggle('off', sh.phase !== 'loaded' && (!sh.url || sh.phase === 'loading'));
  }

  /* Scale: the window is 1512x949 points, drawn at the frame's width. Each page fits its pane's width. */
  new ResizeObserver(() => app.style.setProperty('--k', frame.clientWidth / 1512)).observe(frame);
  const paperRO = new ResizeObserver((entries) => entries.forEach(({ target: p }) => {
    const s = p.clientWidth / 900;
    p.style.setProperty('--s', s);
    p.style.setProperty('--fh', p.clientHeight / s + 'px');
  }));
  $$('.paper').forEach((p) => paperRO.observe(p));

  /* Pointer */
  function pointAt(el) {
    const a = app.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const k = a.width / 1512;
    // An answer is clicked at the end of its text, where the typing goes.
    if (el.matches('.cla')) {
      const end = el.querySelector('.caret').getBoundingClientRect();
      return { x: (end.left - a.left) / k + 4, y: (end.top - a.top + end.height / 2) / k };
    }
    const dx = el.matches('.posting') ? r.width / k / 2 : Math.min(r.width / k / 2, 70);
    return { x: (r.left - a.left) / k + dx, y: (r.top - a.top + r.height / 2) / k };
  }
  // Copies of rows under the lens carry no data-at, so this finds the real control. `scroll` aims at a pane without pressing.
  async function click(at, token, { apply = true, press = true } = {}) {
    const el = $(`[data-at="${at}"]`);
    if (!el) return;
    const p = pointAt(el);
    pointer.style.setProperty('--move', SHOWCASE.move + 'ms');
    pointer.style.setProperty('--mx', p.x + 'px');
    pointer.style.setProperty('--my', p.y + 'px');
    pointer.classList.add('on');
    $$('.btn-in.hov').forEach((b) => b.classList.remove('hov'));
    await wait(SHOWCASE.move);
    if (token !== playing) return;
    if (el.matches('.btn-in')) el.classList.add('hov');
    if (press) {
      pointer.classList.add('down');
      await wait(SHOWCASE.press);
      if (token !== playing) return;
      setTimeout(() => pointer.classList.remove('down'), 300);
    }
    if (apply) { state = act(state, at); render(); }
  }

  /* Player */
  let playing = 0;
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  // A scene plays over and over until another tab is picked. A tab jumps straight to its scene's start; a replay
  // moves back to it with the usual motion. With reduced motion the scene's end state just stays.
  async function playScene(i, replay = false) {
    const token = ++playing;
    if (!replay) setCaption(i);
    if (reduce.matches) {
      state = startOf(i + 1);
      render(true);
      return;
    }
    const start = startOf(i);
    if (!same(state, start)) { state = start; render(!replay); }
    await wait(SHOWCASE.lead);
    for (const step of SHOWCASE.scenes[i].steps) {
      if (token !== playing) return;
      await click(step.at, token, { apply: !step.type, press: !step.scroll });
      if (step.type) {
        for (let n = 1; n <= step.type.length; n++) {
          if (token !== playing) return;
          const text = step.type.slice(0, n);
          if (step.at === 'sheet:url') { state.sheet.url = text; renderSheet(); }
          else { state.writing = true; state.typed = text; renderCover(); }
          await wait(SHOWCASE.key);
        }
        state = act(state, step.at);
      }
      await wait(step.hold ?? SHOWCASE.hold);
    }
    if (token !== playing) return;
    await wait(SHOWCASE.loop);
    if (token === playing) playScene(i, true);
  }

  /* Captions and scene tabs */
  const showcase = frame.closest('.showcase');
  const caption = showcase.querySelector('.caption');
  const tabs = showcase.querySelector('.scene-tabs');
  SHOWCASE.scenes.forEach((sc) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', 'false');
    b.textContent = sc.tab;
    tabs.append(b);
  });
  const tabButtons = [...tabs.querySelectorAll('[role="tab"]')];
  function fillCaption(el, sc) {
    el.textContent = sc.text;
    if (!sc.note) return;
    const note = document.createElement('small');
    note.className = 'cap-note';
    note.textContent = sc.note;
    el.append(note);
  }
  function setCaption(i) {
    if (typeof selectTab === 'function') selectTab(tabs, i);
    const sc = SHOWCASE.scenes[i];
    caption.classList.add('swap');
    setTimeout(() => {
      fillCaption(caption, sc);
      caption.classList.remove('swap');
    }, 160);
  }
  // The caption keeps the height of the longest scene's text at this width, so the window under it never moves
  // when a tab with a longer text (or a note) is picked.
  function fitCaption() {
    const probe = caption.cloneNode(false);
    probe.removeAttribute('aria-live');
    // The caption is only as wide as its text (up to its max-width), so the probe takes the room it could grow to.
    const box = getComputedStyle(caption.parentElement);
    const room = caption.parentElement.clientWidth - parseFloat(box.paddingLeft) - parseFloat(box.paddingRight);
    Object.assign(probe.style, { position: 'absolute', visibility: 'hidden', width: `${room}px`, minHeight: '0' });
    caption.after(probe);
    const tallest = Math.max(...SHOWCASE.scenes.map((sc) => { fillCaption(probe, sc); return probe.offsetHeight; }));
    probe.remove();
    caption.style.minHeight = `${tallest}px`;
  }
  new ResizeObserver(fitCaption).observe(showcase);
  document.fonts?.ready.then(fitCaption);

  tabButtons.forEach((b, i) => b.addEventListener('click', () => playScene(i)));

  // Scene one plays once when the window first comes into view; after that only the tabs play scenes.
  const firstView = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    firstView.disconnect();
    if (!playing) playScene(0);
  }, { threshold: 0.35 });
  firstView.observe(frame);

  // The documents in the window load only when the window comes near the screen, not while the hero animates.
  const loadDocs = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    loadDocs.disconnect();
    $$('iframe[data-src]').forEach((f) => { if (!f.getAttribute('src')) f.src = f.dataset.src; });
  }, { rootMargin: '600px 0px' });
  loadDocs.observe(frame);

  /* First paint, then real notes and diff counts when served over HTTP. */
  function counts() { $$('[data-count]').forEach((el) => { el.textContent = `${el.dataset.count === 'ins' ? '추가' : '삭제'} ${diffCount[el.dataset.count]}곳`; }); }
  counts();
  render(true);
  setCaption(0);

  Promise.all(Object.keys(NOTES).map((d) => fetch(`${DOCS}${d}/notes.json`).then((r) => (r.ok ? r.json() : Promise.reject())).then((n) => { NOTES[d] = n; })))
    .then(() => {
      shown.doc = null;
      shown.app = null;
      render(true);
    })
    .catch(() => {});
  Object.values(COMPARE).forEach((c) => fetch(DOCS + c.diff).then((r) => (r.ok ? r.text() : Promise.reject())).then((html) => {
    c.ins = (html.match(/<ins\b/g) || []).length;
    c.del = (html.match(/<del\b/g) || []).length;
    shown.cmp = null;
  }).catch(() => {}));
})();
