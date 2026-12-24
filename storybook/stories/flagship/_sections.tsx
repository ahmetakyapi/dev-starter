"use client";

import {
  AccordionCell,
  AnnouncementCell,
  AssigneePickerCell,
  AvatarCell,
  BadgeCell,
  BannerAlertCell,
  BreadcrumbCell,
  ButtonGroupCell,
  CarouselCell,
  CheckboxCell,
  ChipCell,
  CloseButtonCell,
  CodeBlockCell,
  ColorPickerCell,
  ComboboxCell,
  CommandPaletteCell,
  CompareSliderCell,
  ContextMenuCell,
  CopyButtonCell,
  DataTableCell,
  DateCalendarCell,
  DatePickerCell,
  DialogCell,
  DigitRollCell,
  DividerCell,
  DropdownMenuCell,
  EmptyStateCell,
  FileDropzoneCell,
  HoldButtonCell,
  HoverCardCell,
  IconCell,
  IconButtonCell,
  InputCell,
  InputOtpCell,
  KanbanBoardCell,
  KbdCell,
  LoadingMarkCell,
  MarqueeCell,
  MeterCell,
  NotificationCenterCell,
  NumberFieldCell,
  PaginationCell,
  PopoverCell,
  ProductTourCell,
  ProgressCell,
  RadioGroupCell,
  RatingCell,
  ReactionsCell,
  RouteProgressCell,
  SearchFieldCell,
  SegmentedControlCell,
  SelectCell,
  SelectionBarCell,
  SheetCell,
  SignaturePadCell,
  SkeletonCell,
  SliderCell,
  SparklineCell,
  SpinnerCell,
  SplitButtonCell,
  SpotArtCell,
  StatCell,
  StepperCell,
  SwitchCell,
  TabsCell,
  TagInputCell,
  TaskListCell,
  TextShimmerCell,
  TextareaCell,
  TickRulerCell,
  TimeFieldCell,
  TimeScrubberCell,
  TimelineCell,
  ToastCell,
  TocNavCell,
  ToggleGroupCell,
  TooltipCell,
  TreeTableCell,
  TreeViewCell,
  WeekCalendarCell,
} from "./_gallery";
import {
  AppWindowCell,
  BlurInCell,
  CornerMascotCell,
  DockCell,
  DockingNavCell,
  DriftColumnsCell,
  HandCalloutCell,
  LiquidGlassCell,
  NoticeDeckCell,
  TrustLineCell,
  WallpaperCell,
} from "./_landing";
import {
  AnimatedIconCell,
  BookCoverCell,
  BorderBeamCell,
  DialCell,
  ExpandableCardCell,
  HalftoneImageCell,
  MarkAnnotateCell,
  MorphIconCell,
  PatternBgCell,
  PixelLoaderCell,
  ReasoningCell,
  ScrambleTextCell,
  SlotTextCell,
  StreamTextCell,
  TerminalCell,
  ThinkingOrbCell,
  ToolCallCell,
} from "./_motion";
import {
  ArcCarouselCell,
  ChannelMatrixCell,
  ConnectionHeroCell,
  DateRangePresetsCell,
  DissolveCell,
  FilterSheetCell,
  MeshGradientCell,
  MorphNavCell,
  PasswordFieldCell,
  QuickPollCell,
  RecordListCell,
  SharePanelCell,
} from "./_extras";
import {
  ActiveFiltersCell,
  AuditLogCell,
  CategoryCardCell,
  CornerLabelCell,
  FeatureTileCell,
  FloatCardsCell,
  FocusStackCell,
  HorizonSceneCell,
  IntegrationCardCell,
  PermissionListCell,
  RequirementListCell,
  SavedViewsCell,
  ScheduleListCell,
  StatStripCell,
  StatusListCell,
  StepRailCell,
  StoryCardCell,
  TickMeterCell,
  ToneTextCell,
} from "./_extras-new";
import {
  ChoiceChipsCell,
  FactorListCell,
  ImpactBarCell,
  InsightCalloutCell,
  LeverCardCell,
  OptionCardsCell,
  PolicyChecksCell,
  SetupCardCell,
  ValueDiffCell,
} from "./_extras-n";
import {
  AttentionListCell,
  ContactListCell,
  DetailPanelCell,
  KeyValueListCell,
  MoneyCell,
  StampCell,
  WorkspaceSwitcherCell,
} from "./_extras-p";
import {
  ArtMatCell,
  FeatureListCell,
  HeadMarkCell,
  OrbCell,
  SectionHeadingCell,
  SignalHubCell,
  StepTabsCell,
} from "./_extras-q";
import {
  ApprovalCardCell,
  DemoFrameCell,
  GlideLinkCell,
  LikeButtonCell,
  MediaLightboxCell,
  NoteCardCell,
  PhaseChecklistCell,
  ProfileIntroCell,
  RulerTocCell,
  ScrollFocusCell,
  ScrollHideBarCell,
  ShotCardCell,
  ShotGridCell,
  StatusIconCell,
  ToolPolicyListCell,
} from "./_extras-r";
import {
  CardFanCell,
  DeviceFrameCell,
  DocExtractCell,
  EdgeBlurCell,
  FolderCardCell,
  FrameRailsCell,
  GlossTileCell,
  OfferCardCell,
  PromptBarCell,
  QueryDemoCell,
  WorkflowTraceCell,
} from "./_extras-s";
import {
  BurstCell,
  CitationsCell,
  ContextMeterCell,
  FeedbackWidgetCell,
  FileDiffCell,
  MagneticCell,
  MultiSelectCell,
  SlideConfirmCell,
  SortableListCell,
  StatefulButtonCell,
  SwipeRowCell,
  TiltCardCell,
  UptimeBarCell,
  VoiceNoteCell,
  WheelPickerCell,
} from "./_extras-t";
import {
  AskAiRowCell,
  DuotoneImageCell,
  FramedHeroCell,
  SiteFooterCell,
  TypePosterCell,
} from "./_extras-u";
import {
  CaseStudyCardCell,
  EclipseHorizonCell,
  FlankShowcaseCell,
  IsoGridCell,
  ShowcaseStripCell,
  SwatchListCell,
} from "./_extras-v";
import {
  AttachmentTrayCell,
  GenerationFrameCell,
  SearchTrailCell,
  UsageLimitsCell,
} from "./_extras-w";
import {
  StepFlowCell,
  SuccessBloomCell,
} from "./_extras-x";
import {
  ApiKeyListCell,
  CommentThreadCell,
  DeliveryLogCell,
  InlineConfirmCell,
  MentionTextareaCell,
  MoneyFieldCell,
  PhoneFieldCell,
  SessionListCell,
} from "./_extras-y";
import { CellGrid } from "./_ui";

/**
 * Galerinin yerleşimi: hangi kuyu hangi bölümde, hangi sırada. Her satırın
 * genişlikleri 6 sütunu doldurur (satır sonunda delik kalmaz) ve boyca benzer
 * örnekler yan yana durur. Bir kuyunun bölümü `_data.ts` → `GROUP_OF` ile aynı
 * olmalı: başlıktaki sayı oradan gelir.
 */

function TemelGroup() {
  return (
    <CellGrid>
      <IconCell />
      <IconButtonCell />
      <ButtonGroupCell />
      <CopyButtonCell />
      <KbdCell />
      <CloseButtonCell />
      <BadgeCell />
      <AvatarCell />
      <DividerCell />
      <HoldButtonCell />
      <SplitButtonCell />
      <ReactionsCell />
      <StatefulButtonCell />
      <SlideConfirmCell />
      <AnimatedIconCell />
      <InlineConfirmCell />
      <LikeButtonCell />
      <MorphIconCell />
    </CellGrid>
  );
}

function FormGroup() {
  return (
    <>
      <CellGrid>
        <SwitchCell />
        <CheckboxCell />
        <RadioGroupCell />
        <SelectCell />
        <ComboboxCell />
        <SegmentedControlCell />
        <ChipCell />
        <ToggleGroupCell />
        <DateRangePresetsCell />
        <SignaturePadCell />
        <AssigneePickerCell />
        <MultiSelectCell />
        <ChannelMatrixCell />
        <ChoiceChipsCell />
        <RequirementListCell />
        <PermissionListCell />
        <OptionCardsCell />
        <QuickPollCell />
        <LeverCardCell />
      </CellGrid>
      <CellGrid>
        <DateCalendarCell />
        <ColorPickerCell />
        <DatePickerCell />
        <TimeFieldCell />
        <FileDropzoneCell />
        <InputOtpCell />
        <TextareaCell />
        <TagInputCell />
        <SliderCell />
        <InputCell />
        <SearchFieldCell />
        <NumberFieldCell />
        <PasswordFieldCell />
        <RatingCell />
        <TickRulerCell />
        <WheelPickerCell />
        <TimeScrubberCell />
        <DialCell />
        <PhoneFieldCell />
        <MoneyFieldCell />
        <MentionTextareaCell />
      </CellGrid>
    </>
  );
}

function GezinmeGroup() {
  return (
    <CellGrid>
      <TabsCell />
      <StepperCell />
      <CarouselCell />
      <AccordionCell />
      <BreadcrumbCell />
      <MarqueeCell />
      <SetupCardCell />
      <WorkspaceSwitcherCell />
      <ActiveFiltersCell />
      <SavedViewsCell />
      <TocNavCell />
      <RulerTocCell />
      <DockCell />
      <DockingNavCell />
      <CategoryCardCell />
      <MorphNavCell />
      <CornerMascotCell />
      <SiteFooterCell />
    </CellGrid>
  );
}

function KatmanGroup() {
  return (
    <CellGrid>
      <DropdownMenuCell />
      <ContextMenuCell />
      <HoverCardCell />
      <DialogCell />
      <SheetCell />
      <PopoverCell />
      <TooltipCell />
      <CommandPaletteCell />
      <NotificationCenterCell />
      <FilterSheetCell />
      <MediaLightboxCell />
      <SharePanelCell />
      <ProductTourCell />
      <ScrollHideBarCell />
      <ExpandableCardCell />
    </CellGrid>
  );
}

function DurumGroup() {
  return (
    <>
      <CellGrid>
        <BannerAlertCell />
        <MeterCell />
        <ProgressCell />
        <InsightCalloutCell />
        <ToastCell />
        <ImpactBarCell />
        <PolicyChecksCell />
        <TickMeterCell />
        <AnnouncementCell />
        <StampCell />
        <FeedbackWidgetCell />
      </CellGrid>
      <CellGrid>
        <SpinnerCell />
        <LoadingMarkCell />
        <PixelLoaderCell />
        <SkeletonCell />
        <TextShimmerCell />
        <RouteProgressCell />
      </CellGrid>
    </>
  );
}

function VeriGroup() {
  return (
    <CellGrid>
      <DataTableCell />
      <StatCell />
      <TreeTableCell />
      <TimelineCell />
      <TreeViewCell />
      <DigitRollCell />
      <MoneyCell />
      <SparklineCell />
      <SelectionBarCell />
      <TaskListCell />
      <CompareSliderCell />
      <KanbanBoardCell />
      <WeekCalendarCell />
      <UptimeBarCell />
      <ScheduleListCell />
      <FactorListCell />
      <StatusListCell />
      <KeyValueListCell />
      <PhaseChecklistCell />
      <ContactListCell />
      <ValueDiffCell />
      <AttentionListCell />
      <SpotArtCell />
      <DetailPanelCell />
      <SwipeRowCell />
      <RecordListCell />
      <EmptyStateCell />
      <SortableListCell />
      <CodeBlockCell />
      <PaginationCell />
      <StatusIconCell />
      <IntegrationCardCell />
      <AuditLogCell />
      <CommentThreadCell />
      <ApiKeyListCell />
      <SessionListCell />
      <DeliveryLogCell />
    </CellGrid>
  );
}

function AjanGroup() {
  return (
    <CellGrid>
      <ThinkingOrbCell />
      <ToolCallCell />
      <ReasoningCell />
      <StreamTextCell />
      <SignalHubCell />
      <ApprovalCardCell />
      <ToolPolicyListCell />
      <WorkflowTraceCell />
      <GenerationFrameCell />
      <DocExtractCell />
      <AttachmentTrayCell />
      <CitationsCell />
      <ContextMeterCell />
      <FileDiffCell />
      <VoiceNoteCell />
      <SearchTrailCell />
      <UsageLimitsCell />
      <QueryDemoCell />
      <PromptBarCell />
      <AskAiRowCell />
    </CellGrid>
  );
}

function TanitimGroup() {
  return (
    <>
      <CellGrid>
        <BlurInCell />
        <ToneTextCell />
        <CornerLabelCell />
        <SlotTextCell />
        <ScrambleTextCell />
        <MarkAnnotateCell />
        <HandCalloutCell />
        <TrustLineCell />
        <HeadMarkCell />
        <GlideLinkCell />
        <SectionHeadingCell />
        <TypePosterCell />
      </CellGrid>
      <CellGrid>
        <FramedHeroCell />
        <EclipseHorizonCell />
        <ConnectionHeroCell />
        <MeshGradientCell />
        <LiquidGlassCell />
        <PatternBgCell />
        <HorizonSceneCell />
        <WallpaperCell />
        <HalftoneImageCell />
        <DuotoneImageCell />
        <DriftColumnsCell />
        <IsoGridCell />
        <OrbCell />
        <ProfileIntroCell />
        <FlankShowcaseCell />
        <EdgeBlurCell />
      </CellGrid>
      <CellGrid>
        <AppWindowCell />
        <GlossTileCell />
        <FolderCardCell />
        <CardFanCell />
        <ArcCarouselCell />
        <SwatchListCell />
        <OfferCardCell />
        <DeviceFrameCell />
        <FloatCardsCell />
        <FocusStackCell />
        <ShowcaseStripCell />
        <StepRailCell />
        <FeatureListCell />
        <NoticeDeckCell />
        <NoteCardCell />
        <FeatureTileCell />
        <StoryCardCell />
        <ArtMatCell />
        <StatStripCell />
        <FrameRailsCell />
        <StepTabsCell />
        <ShotGridCell />
        <ShotCardCell />
        <DemoFrameCell />
        <BookCoverCell />
        <CaseStudyCardCell />
      </CellGrid>
    </>
  );
}

function HareketGroup() {
  return (
    <CellGrid>
      <MagneticCell />
      <TiltCardCell />
      <BurstCell />
      <ScrollFocusCell />
      <TerminalCell />
      <StepFlowCell />
      <DissolveCell />
      <SuccessBloomCell />
      <BorderBeamCell />
    </CellGrid>
  );
}

/** Sayfadaki bölümler kenar çubuğunun 12 grubuna bağlı (2026-12-17); küçük gruplar tek bölümde. */
export const GALLERY_GROUPS = [
  { id: "temel", ids: ["temel", "buton"], title: "Temel ve Butonlar", note: "İkon, rozet ve basılan her şey: her ekranın harfleri.", Group: TemelGroup },
  { id: "form", ids: ["form"], title: "", note: undefined, Group: FormGroup },
  { id: "gezinme", ids: ["gezinme"], title: "", note: undefined, Group: GezinmeGroup },
  { id: "katman", ids: ["katman"], title: "", note: undefined, Group: KatmanGroup },
  { id: "durum", ids: ["durum"], title: "", note: undefined, Group: DurumGroup },
  { id: "veri", ids: ["veri"], title: "", note: undefined, Group: VeriGroup },
  { id: "ajan", ids: ["ajan"], title: "", note: undefined, Group: AjanGroup },
  { id: "tanitim", ids: ["metin", "kahraman", "kart"], title: "Başlık, Kahraman ve Kart", note: "Tanıtım sayfasının parçaları: başlık, ilk ekran, zemin ve ürün kartları.", Group: TanitimGroup },
  { id: "hareket", ids: ["hareket"], title: "", note: undefined, Group: HareketGroup },
] as const;
