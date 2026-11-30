import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { AbsoluteFill } from "remotion";
import { Background, ProgressBar } from "../template/Background";
import {
  BarsScene,
  CompareScene,
  CTAScene,
  HeadlineScene,
  ListScene,
  StatScene,
} from "../template/scenes";
import { theme } from "../template/theme";

// Topic: will AI take your job? — 9:16 reel, ~38s, text only.
export const FPS = 30;
const TRANSITION = 12;

// Scene lengths in seconds, in order. Keep in sync with the JSX below.
const SCENES = [3.5, 4, 5, 8, 6, 8.5, 5];
export const AI_JOBS_DURATION =
  SCENES.reduce((sum, s) => sum + Math.round(s * FPS), 0) -
  (SCENES.length - 1) * TRANSITION;

const next = () => (
  <TransitionSeries.Transition
    presentation={slide({ direction: "from-left" })}
    timing={linearTiming({ durationInFrames: TRANSITION })}
  />
);
const crossfade = () => (
  <TransitionSeries.Transition
    presentation={fade()}
    timing={linearTiming({ durationInFrames: TRANSITION })}
  />
);

export const AiJobsReel: React.FC = () => {
  return (
    <AbsoluteFill>
      <Background />
      <TransitionSeries>
        <TransitionSeries.Sequence name="Hook" durationInFrames={Math.round(3.5 * FPS)}>
          <HeadlineScene
            lines={[
              { text: "هل الذكاء الاصطناعي", highlight: ["الذكاء", "الاصطناعي"], size: 100 },
              { text: "هياخد شغلك؟", at: 0.6, size: 130 },
            ]}
          />
        </TransitionSeries.Sequence>
        {crossfade()}
        <TransitionSeries.Sequence name="Answer" durationInFrames={4 * FPS}>
          <HeadlineScene
            lines={[
              { text: "لأ..", size: 170, color: theme.danger },
              {
                text: "بس اللي بيعرف يستخدمه هياخده",
                highlight: ["يستخدمه"],
                at: 0.8,
                size: 96,
              },
            ]}
          />
        </TransitionSeries.Sequence>
        {next()}
        <TransitionSeries.Sequence name="Exposure stat" durationInFrames={5 * FPS}>
          <StatScene
            value={40}
            prefix="~"
            suffix="%"
            label="من الوظايف في العالم هتتأثر بالذكاء الاصطناعي"
            highlight={["هتتأثر"]}
            source="صندوق النقد الدولي، يناير 2024"
          />
        </TransitionSeries.Sequence>
        {next()}
        <TransitionSeries.Sequence name="Jobs compare" durationInFrames={8 * FPS}>
          <CompareScene
            top={{
              title: "وظايف بتقل",
              trend: "down",
              color: theme.danger,
              items: ["إدخال البيانات", "الكاشير وبيع التذاكر", "السكرتارية والأعمال الإدارية"],
            }}
            bottom={{
              title: "وظايف بتزيد",
              trend: "up",
              color: theme.success,
              items: ["متخصص بيانات", "مهندس ذكاء اصطناعي", "أمن المعلومات"],
            }}
            source="المنتدى الاقتصادي العالمي، مستقبل الوظائف 2025"
          />
        </TransitionSeries.Sequence>
        {next()}
        <TransitionSeries.Sequence name="Jobs balance" durationInFrames={6 * FPS}>
          <BarsScene
            title="لحد سنة 2030"
            bars={[
              { label: "وظايف جديدة", value: 170, unit: "مليون", color: theme.success },
              { label: "وظايف هتختفي", value: 92, unit: "مليون", color: theme.danger },
            ]}
            result="يعني 78 مليون فرصة زيادة"
            resultHighlight={["78", "مليون"]}
            source="المنتدى الاقتصادي العالمي، مستقبل الوظائف 2025"
          />
        </TransitionSeries.Sequence>
        {next()}
        <TransitionSeries.Sequence name="Skills" durationInFrames={Math.round(8.5 * FPS)}>
          <ListScene
            title="أهم 3 مهارات"
            titleHighlight={["3", "مهارات"]}
            items={[
              { title: "استخدم أدوات الـ AI", detail: "في شغلك كل يوم، مش مرة في الشهر" },
              { title: "التفكير التحليلي", detail: "تفهم المشكلة قبل ما تحلها" },
              { title: "التعلّم المستمر", detail: "اللي بيتعلم أسرع بيكسب" },
            ]}
          />
        </TransitionSeries.Sequence>
        {crossfade()}
        <TransitionSeries.Sequence name="CTA" durationInFrames={5 * FPS}>
          <CTAScene
            headline="ابدأ النهارده"
            highlight={["النهارده"]}
            action="احفظ الفيديو"
          />
        </TransitionSeries.Sequence>
      </TransitionSeries>
      <ProgressBar />
    </AbsoluteFill>
  );
};
