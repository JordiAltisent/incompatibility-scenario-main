import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { CriteriaComponent } from './criteria.component';
import { AssessmentService } from 'src/app/features/assessment.service';
import { InteroperabilityService } from '../../interoperability.service';
import { Assessment, emptyAssessment } from '../../assessment';
import { Interoperability, Question } from '@shared/storage/interoperabilities';
import { ChangeDetectorRef } from '@angular/core';
import { provideAnimations } from '@angular/platform-browser/animations';
import { BrowserDynamicTestingModule, platformBrowserDynamicTesting } from '@angular/platform-browser-dynamic/testing';
import exportFromJSON from 'export-from-json';

jest.mock('export-from-json', () => ({
  __esModule: true,
  default: jest.fn(),
}));

describe('CriteriaComponent', () => {
  let component: CriteriaComponent;
  let assessmentService: jest.Mocked<AssessmentService>;
  let router: jest.Mocked<Router>;
  let interoperabilityService: jest.Mocked<InteroperabilityService>;
  let changeDetectorRef: jest.Mocked<ChangeDetectorRef>;

  const mockQuestion: Question = {
    id: '1',
    text: 'Test Question',
    justification: '',
    possibleAnswers: [
      { id: 'ans1', text: 'Answer 1', value: 100, checked: false },
      { id: 'ans2', text: 'Answer 2', value: 75, checked: false },
    ],
  };

  const mockInteroperability: Interoperability = {
    id: '1',
    name: 'Test Interop',
    shortDescription: 'Short',
    description: 'Description',
    checked: true,
    questions: [mockQuestion],
  };

  const mockInteroperability2: Interoperability = {
    id: '2',
    name: 'Test Interop 2',
    shortDescription: 'Short 2',
    description: 'Description 2',
    checked: true,
    questions: [mockQuestion],
  };

  beforeAll(() => {
    TestBed.initTestEnvironment(
      BrowserDynamicTestingModule,
      platformBrowserDynamicTesting()
    );
  });

  beforeEach(() => {
    const mockAssessment: Assessment = {
      ...emptyAssessment,
      newSpecification: 'NewSpec',
    };

    const assessmentServiceMock = {
      getFromLocalStorage: jest.fn(),
      get: jest.fn(() => mockAssessment),
      getDimensionsLengthFromCurrentAssessment: jest.fn(() => 1),
      getViewsLengthFromCurrentAssessment: jest.fn(() => 1),
      getIsViews: jest.fn(() => true),
      getActiveInteroperabilities: jest.fn(() => [mockInteroperability]),
      getActiveDimensions: jest.fn(() => [mockInteroperability]),
      saveInLocalStorage: jest.fn(),
      setInteroperabilities: jest.fn(),
      setDimensions: jest.fn(),
      setResultList: jest.fn(),
      removeFromLocalStorage: jest.fn(),
    };

    const routerMock = {
      navigate: jest.fn(),
    };

    const interoperabilityServiceMock = {};

    const changeDetectorRefMock = {
      markForCheck: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        provideAnimations(),
        { provide: AssessmentService, useValue: assessmentServiceMock },
        { provide: Router, useValue: routerMock },
        { provide: InteroperabilityService, useValue: interoperabilityServiceMock },
        { provide: ChangeDetectorRef, useValue: changeDetectorRefMock },
        FormBuilder,
      ],
    });

    assessmentService = TestBed.inject(AssessmentService) as jest.Mocked<AssessmentService>;
    router = TestBed.inject(Router) as jest.Mocked<Router>;
    interoperabilityService = TestBed.inject(InteroperabilityService) as jest.Mocked<InteroperabilityService>;
    changeDetectorRef = TestBed.inject(ChangeDetectorRef) as jest.Mocked<ChangeDetectorRef>;

    // Create component manually without rendering template
    component = new CriteriaComponent(
      assessmentService,
      router,
      TestBed.inject(FormBuilder),
      interoperabilityService,
      changeDetectorRef
    );
  });

  describe('initForm', () => {
    it('should create form groups for all questions', () => {
      component.activeInteroperabilityOrDimensionList = [mockInteroperability];
      component.initForm();

      const questionKey = `question_${mockInteroperability.id}_${mockQuestion.id}`;
      expect(component.questionsForm.get(questionKey)).toBeDefined();
    });
  });

  describe('getQuestionFormGroupKey', () => {
    it('should return correct form group key', () => {
      const key = component.getQuestionFormGroupKey('interop1', 'question1');

      expect(key).toBe('question_interop1_question1');
    });
  });

  describe('getQuestionFormGroup', () => {
    it('should return form group for question', () => {
      component.activeInteroperabilityOrDimensionList = [mockInteroperability];
      component.initForm();

      const formGroup = component.getQuestionFormGroup(mockInteroperability.id, mockQuestion.id);

      expect(formGroup).toBeDefined();
    });
  });

  describe('getSelectedAnswerControl', () => {
    it('should return selectedAnswer control', () => {
      component.activeInteroperabilityOrDimensionList = [mockInteroperability];
      component.initForm();

      const control = component.getSelectedAnswerControl(mockInteroperability.id, mockQuestion.id);

      expect(control).toBeDefined();
    });
  });

  describe('getJustificationControl', () => {
    it('should return justification control', () => {
      component.activeInteroperabilityOrDimensionList = [mockInteroperability];
      component.initForm();

      const control = component.getJustificationControl(mockInteroperability.id, mockQuestion.id);

      expect(control).toBeDefined();
    });
  });

  describe('onAnswerSelected', () => {
    it('should update selected answer in form', () => {
      component.activeInteroperabilityOrDimensionList = [mockInteroperability];
      component.initForm();

      const answer = { id: 'ans1', text: 'Answer 1', value: 100, checked: false };
      component.onAnswerSelected(mockInteroperability.id, mockQuestion.id, answer);

      const formGroup = component.getQuestionFormGroup(mockInteroperability.id, mockQuestion.id);
      expect(formGroup.get('selectedAnswer')?.value).toBe(100);
      expect(formGroup.get('selectedAnswerObject')?.value).toEqual(answer);
    });
  });

  describe('saveAnswers', () => {
    it('should call setInteroperabilities when isViews is true', () => {
      assessmentService.getIsViews.mockReturnValue(true);
      component.activeInteroperabilityOrDimensionList = [mockInteroperability];

      component.saveAnswers();

      expect(assessmentService.setInteroperabilities).toHaveBeenCalled();
    });

    it('should call setDimensions when isViews is false', () => {
      assessmentService.getIsViews.mockReturnValue(false);
      component.activeInteroperabilityOrDimensionList = [mockInteroperability];

      component.saveAnswers();

      expect(assessmentService.setDimensions).toHaveBeenCalled();
    });
  });

  describe('validateAllQuestions', () => {
    it('should return true when all questions are answered', () => {
      component.activeInteroperabilityOrDimensionList = [mockInteroperability];
      component.initForm();

      const answer = { id: 'ans1', text: 'Answer 1', value: 100, checked: false };
      component.onAnswerSelected(mockInteroperability.id, mockQuestion.id, answer);

      const formGroup = component.getQuestionFormGroup(mockInteroperability.id, mockQuestion.id);
      formGroup.patchValue({ justification: 'Test justification' });

      const isValid = component.validateAllQuestions();

      expect(isValid).toBe(true);
      expect(component.missingQuestions.length).toBe(0);
    });

    it('should return false when questions are missing answers', () => {
      const questionWithoutAnswer: Question = {
        id: '2',
        text: 'Unanswered Question',
        justification: '',
        possibleAnswers: [
          { id: 'ans1', text: 'Answer 1', value: 100, checked: false },
        ],
      };

      const interopWithoutAnswer: Interoperability = {
        id: '3',
        name: 'Interop Without Answer',
        shortDescription: 'Short',
        description: 'Description',
        checked: true,
        questions: [questionWithoutAnswer],
      };

      component.activeInteroperabilityOrDimensionList = [interopWithoutAnswer];
      component.initForm();

      const isValid = component.validateAllQuestions();

      expect(isValid).toBe(false);
      expect(component.missingQuestions.length).toBeGreaterThan(0);
    });
  });

  describe('download', () => {
    it('should trigger file download', () => {
        const mockData = { ...emptyAssessment };
        assessmentService.get.mockReturnValue(mockData);

        const mockedExportFromJSON = exportFromJSON as jest.MockedFunction<
        typeof exportFromJSON
        >;

        mockedExportFromJSON.mockImplementation(() => undefined);

        // si tu código usa exportFromJSON.types.json
        (mockedExportFromJSON as any).types = { json: 'json' };

        expect(() => component.download()).not.toThrow();
        expect(mockedExportFromJSON).toHaveBeenCalled();
    });
    });


  describe('onTabActivated', () => {
    it('should update tab position and visibility on tab activation', () => {
      component.activeInteroperabilityOrDimensionList = [mockInteroperability, mockInteroperability2];
      component.euiTabs = { tabs: [1, 2] } as any;

      component.onTabActivated({ tab: {} as any, index: 1 });

      expect(component.tabPosition).toBe(1);
      expect(component.isFinishVisible).toBe(true);
    });
  });

  describe('previousComponent', () => {
    it('should clear data and navigate to selectViews when isViews is true', () => {
      assessmentService.getIsViews.mockReturnValue(true);

      component.previousComponent();

      expect(assessmentService.setResultList).toHaveBeenCalledWith([]);
      expect(assessmentService.removeFromLocalStorage).toHaveBeenCalled();
      expect(router.navigate).toHaveBeenCalledWith(['/editor/selectViews']);
    });

    it('should clear data and navigate to selectDimensions when isViews is false', () => {
      assessmentService.getIsViews.mockReturnValue(false);

      component.previousComponent();

      expect(assessmentService.setResultList).toHaveBeenCalledWith([]);
      expect(assessmentService.removeFromLocalStorage).toHaveBeenCalled();
      expect(router.navigate).toHaveBeenCalledWith(['/editor/selectDimensions']);
    });
  });

  describe('getGroupedMissingQuestions', () => {
    it('should group missing questions by category', () => {
      component.missingQuestions = [
        { questionId: 1, title: 'Category A', questionText: 'Q1', interoperabilityIndex: 0 },
        { questionId: 2, title: 'Category A', questionText: 'Q2', interoperabilityIndex: 0 },
        { questionId: 3, title: 'Category B', questionText: 'Q3', interoperabilityIndex: 1 },
      ];

      const grouped = component.getGroupedMissingQuestions();

      expect(grouped.length).toBe(2);
      expect(grouped[0].categoryName).toBe('Category A');
      expect(grouped[0].questions.length).toBe(2);
    });
  });

  describe('goToMissingQuestion', () => {
    it('should navigate to missing question and scroll into view', fakeAsync(() => {
      component.activeInteroperabilityOrDimensionList = [mockInteroperability, mockInteroperability2];
      component.euiTabs = { activateTab: jest.fn(), tabs: [1, 2] } as any;
      component.dialog = { closeDialog: jest.fn() } as any;

      const mockElement = { scrollIntoView: jest.fn(), classList: { add: jest.fn(), remove: jest.fn() } };
      jest.spyOn(document, 'getElementById').mockReturnValue(mockElement as any);

      const missingQuestion = {
        questionId: 1,
        interoperabilityId: '2',
        interoperabilityIndex: 1,
        title: 'Test',
        questionText: 'Test Q',
      };

      component.goToMissingQuestion(missingQuestion);

      tick(300);

      expect(component.dialog.closeDialog).toHaveBeenCalled();
      expect(mockElement.scrollIntoView).toHaveBeenCalled();
    }));
  });

  describe('getMissingQuestionsByInteroperability', () => {
    it('should return missing questions for interoperability', () => {
      component.missingQuestions = [
        { questionId: 1, title: 'Test Interop', questionText: 'Q1', interoperabilityIndex: 0 },
        { questionId: 2, title: 'Other Interop', questionText: 'Q2', interoperabilityIndex: 1 },
      ];

      const missing = component.getMissingQuestionsByInteroperability(mockInteroperability);

      expect(missing.length).toBe(1);
      expect(missing[0].title).toBe('Test Interop');
    });
  });
});