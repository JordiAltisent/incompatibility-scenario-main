import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { SelectViewsComponent } from './selectViews.component';
import { AssessmentService } from 'src/app/features/assessment.service';
import { InteroperabilityService } from '../../interoperability.service';
import { EuiMessageBoxService } from '@eui/components/eui-message-box';
import { BrowserDynamicTestingModule, platformBrowserDynamicTesting } from '@angular/platform-browser-dynamic/testing';
import { Interoperability } from '@shared/storage/interoperabilities';
import { Assessment, emptyAssessment } from '../../assessment';

describe('SelectViewsComponent', () => {
  let component: SelectViewsComponent;
  let assessmentService: jest.Mocked<AssessmentService>;
  let interoperabilityService: jest.Mocked<InteroperabilityService>;
  let router: jest.Mocked<Router>;
  let euiMessageBoxService: jest.Mocked<EuiMessageBoxService>;

  const mockInteroperabilities: Interoperability[] = [
    { name: 'View1', description: 'Description 1', checked: false } as Interoperability,
    { name: 'View2', description: 'Description 2', checked: false } as Interoperability,
    { name: 'View3', description: 'Description 3', checked: false } as Interoperability,
  ];

  beforeAll(() => {
    TestBed.initTestEnvironment(
      BrowserDynamicTestingModule,
      platformBrowserDynamicTesting()
    );
  });

  beforeEach(async () => {
    const mockAssessment: Assessment = { ...emptyAssessment };

    const assessmentServiceMock = {
      getFromLocalStorage: jest.fn(),
      getDescription: jest.fn(),
      get: jest.fn(() => mockAssessment),
      getViewsLengthFromCurrentAssessment: jest.fn(() => 0),
      saveInLocalStorage: jest.fn(),
    };

    const interoperabilityServiceMock = {
      getInteroperabilitiesList: jest.fn(() => [...mockInteroperabilities]),
    };

    const routerMock = {
      navigate: jest.fn(),
    };

    const euiMessageBoxServiceMock = {
      openMessageBox: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [SelectViewsComponent],
      providers: [
        { provide: AssessmentService, useValue: assessmentServiceMock },
        { provide: InteroperabilityService, useValue: interoperabilityServiceMock },
        { provide: Router, useValue: routerMock },
        { provide: EuiMessageBoxService, useValue: euiMessageBoxServiceMock },
      ],
    }).compileComponents();

    assessmentService = TestBed.inject(AssessmentService) as jest.Mocked<AssessmentService>;
    interoperabilityService = TestBed.inject(InteroperabilityService) as jest.Mocked<InteroperabilityService>;
    router = TestBed.inject(Router) as jest.Mocked<Router>;
    euiMessageBoxService = TestBed.inject(EuiMessageBoxService) as jest.Mocked<EuiMessageBoxService>;

    component = TestBed.createComponent(SelectViewsComponent).componentInstance;
  });

  describe('initialization', () => {
    it('should initialize with empty interoperability list', () => {
      expect(component.interoperabilityList).toEqual([]);
    });

    it('should initialize isMessageVisible as false', () => {
      expect(component.isMessageVisible).toBe(false);
    });
  });

  describe('ngOnInit', () => {
    it('should call getFromLocalStorage', () => {
      component.ngOnInit();
      expect(assessmentService.getFromLocalStorage).toHaveBeenCalled();
    });

    it('should get interoperabilities list from service', () => {
      component.ngOnInit();
      expect(interoperabilityService.getInteroperabilitiesList).toHaveBeenCalled();
      expect(component.interoperabilityList).toEqual(mockInteroperabilities);
    });

    it('should navigate to home if no description exists', () => {
      assessmentService.getDescription.mockReturnValue(null);
      
      component.ngOnInit();
      
      expect(router.navigate).toHaveBeenCalledWith(['/editor/home']);
    });

    it('should not navigate if description exists', () => {
      assessmentService.getDescription.mockReturnValue('Test Description');
      
      component.ngOnInit();
      
      expect(router.navigate).not.toHaveBeenCalled();
    });

    it('should clear dimensions array', () => {
      const mockAssessment: Assessment = { 
        ...emptyAssessment,
        dimensions: [{ id: '1', name: 'Dim1', checked: false } as Interoperability]
      };
      assessmentService.get.mockReturnValue(mockAssessment);
      assessmentService.getDescription.mockReturnValue('Test');
      assessmentService.getViewsLengthFromCurrentAssessment.mockReturnValue(0);

      component.ngOnInit();

      expect(mockAssessment.dimensions).toEqual([]);
    });

    it('should clear views array', () => {
      const mockAssessment: Assessment = { 
        ...emptyAssessment,
        views: [{ id: '1', name: 'View1', description: 'Desc', shortDescription: 'Short', checked: false, questions: [] } as Interoperability]
      };
      assessmentService.get.mockReturnValue(mockAssessment);
      assessmentService.getDescription.mockReturnValue('Test');
      assessmentService.getViewsLengthFromCurrentAssessment.mockReturnValue(0);

      component.ngOnInit();

      expect(mockAssessment.views).toEqual([]);
    });

    it('should mark existing views as checked', () => {
      const existingView: Interoperability = { 
        id: '1', 
        name: 'View1', 
        shortDescription: 'Short', 
        description: 'Description 1', 
        checked: false, 
        questions: [] 
      };
      const mockAssessment: Assessment = {
        ...emptyAssessment,
        views: [existingView]
      };
      
      assessmentService.get.mockReturnValue(mockAssessment);
      assessmentService.getDescription.mockReturnValue('Test');
      assessmentService.getViewsLengthFromCurrentAssessment.mockReturnValue(1);
      interoperabilityService.getInteroperabilitiesList.mockReturnValue([
        { id: '1', name: 'View1', shortDescription: 'Short', description: 'Description 1', checked: false, questions: [] } as Interoperability,
        { id: '2', name: 'View2', shortDescription: 'Short', description: 'Description 2', checked: false, questions: [] } as Interoperability,
      ]);

      component.ngOnInit();

      expect(component.interoperabilityList[0].checked).toBe(true);
      expect(component.interoperabilityList[1].checked).toBe(false);
    });

    it('should handle multiple existing views', () => {
      const mockAssessment: Assessment = { 
        ...emptyAssessment,
        views: [
          { id: '1', name: 'View1', shortDescription: 'Short', description: 'Desc', checked: false, questions: [] } as Interoperability,
          { id: '2', name: 'View2', shortDescription: 'Short', description: 'Desc', checked: false, questions: [] } as Interoperability,
        ]
      };
      
      assessmentService.get.mockReturnValue(mockAssessment);
      assessmentService.getDescription.mockReturnValue('Test');
      assessmentService.getViewsLengthFromCurrentAssessment.mockReturnValue(2);
      interoperabilityService.getInteroperabilitiesList.mockReturnValue([
        { id: '1', name: 'View1', shortDescription: 'Short', description: 'Description 1', checked: false, questions: [] } as Interoperability,
        { id: '2', name: 'View2', shortDescription: 'Short', description: 'Description 2', checked: false, questions: [] } as Interoperability,
        { id: '3', name: 'View3', shortDescription: 'Short', description: 'Description 3', checked: false, questions: [] } as Interoperability,
      ]);

      component.ngOnInit();

      expect(component.interoperabilityList[0].checked).toBe(true);
      expect(component.interoperabilityList[1].checked).toBe(true);
      expect(component.interoperabilityList[2].checked).toBe(false);
    });
  });

  describe('onNavigateBack', () => {
    it('should navigate to editor/starting', () => {
      component.onNavigateBack();
      expect(router.navigate).toHaveBeenCalledWith(['editor/starting']);
    });
  });

  describe('checkViews', () => {
    it('should return true if at least one view is checked', () => {
      component.interoperabilityList = [
        { name: 'View1', description: 'Description 1', checked: false } as Interoperability,
        { name: 'View2', description: 'Description 2', checked: true } as Interoperability,
      ];

      expect(component.checkViews()).toBe(true);
    });

    it('should return false if no views are checked', () => {
      component.interoperabilityList = [
        { name: 'View1', description: 'Description 1', checked: false } as Interoperability,
        { name: 'View2', description: 'Description 2', checked: false } as Interoperability,
      ];

      expect(component.checkViews()).toBe(false);
    });

    it('should return false if interoperability list is empty', () => {
      component.interoperabilityList = [];

      expect(component.checkViews()).toBe(false);
    });

    it('should return true if all views are checked', () => {
      component.interoperabilityList = [
        { name: 'View1', description: 'Description 1', checked: true } as Interoperability,
        { name: 'View2', description: 'Description 2', checked: true } as Interoperability,
      ];

      expect(component.checkViews()).toBe(true);
    });
  });

  describe('setData', () => {
    it('should add checked views to assessment', () => {
      const mockAssessment: Assessment = { ...emptyAssessment };
      assessmentService.get.mockReturnValue(mockAssessment);
      assessmentService.getViewsLengthFromCurrentAssessment.mockReturnValue(1);

      component.interoperabilityList = [
        { id: '1', name: 'View1', shortDescription: 'Short', description: 'Description 1', checked: true, questions: [] } as Interoperability,
        { id: '2', name: 'View2', shortDescription: 'Short', description: 'Description 2', checked: false, questions: [] } as Interoperability,
      ];

      component.setData();

      expect(mockAssessment.views.length).toBe(1);
      expect(mockAssessment.views[0].name).toBe('View1');
    });

    it('should save assessment in local storage', () => {
      const mockAssessment: Assessment = { ...emptyAssessment };
      assessmentService.get.mockReturnValue(mockAssessment);
      assessmentService.getViewsLengthFromCurrentAssessment.mockReturnValue(0);

      component.interoperabilityList = [];

      component.setData();

      expect(assessmentService.saveInLocalStorage).toHaveBeenCalled();
    });

    it('should navigate to criteria page if at least one view is selected', () => {
      const mockAssessment: Assessment = { ...emptyAssessment };
      assessmentService.get.mockReturnValue(mockAssessment);
      assessmentService.getViewsLengthFromCurrentAssessment.mockReturnValue(1);

      component.interoperabilityList = [
        { id: '1', name: 'View1', shortDescription: 'Short', description: 'Description 1', checked: true, questions: [] } as Interoperability,
      ];

      component.setData();

      expect(router.navigate).toHaveBeenCalledWith(['/editor/criteria']);
    });

    it('should not navigate if no views are selected', () => {
      const mockAssessment: Assessment = { ...emptyAssessment };
      assessmentService.get.mockReturnValue(mockAssessment);
      assessmentService.getViewsLengthFromCurrentAssessment.mockReturnValue(0);

      component.interoperabilityList = [
        { id: '1', name: 'View1', shortDescription: 'Short', description: 'Description 1', checked: false, questions: [] } as Interoperability,
      ];

      component.setData();

      expect(router.navigate).not.toHaveBeenCalled();
    });

    it('should add multiple checked views to assessment', () => {
      const mockAssessment: Assessment = { ...emptyAssessment };
      assessmentService.get.mockReturnValue(mockAssessment);
      assessmentService.getViewsLengthFromCurrentAssessment.mockReturnValue(2);

      component.interoperabilityList = [
        { id: '1', name: 'View1', shortDescription: 'Short', description: 'Description 1', checked: true, questions: [] } as Interoperability,
        { id: '2', name: 'View2', shortDescription: 'Short', description: 'Description 2', checked: true, questions: [] } as Interoperability,
        { id: '3', name: 'View3', shortDescription: 'Short', description: 'Description 3', checked: false, questions: [] } as Interoperability,
      ];

      component.setData();

      expect(mockAssessment.views.length).toBe(4);
    });
  });

  describe('openViewInformationModal', () => {
    it('should open message box with view information', () => {
      const view: Interoperability = {
        name: 'Test View',
        description: 'Test Description',
        checked: false,
      } as Interoperability;

      component.openViewInformationModal(view);

      expect(euiMessageBoxService.openMessageBox).toHaveBeenCalled();
      const config = euiMessageBoxService.openMessageBox.mock.calls[0][0];
      expect(config.title).toBe('Test View');
      expect(config.content).toBe('Test Description');
    });

    it('should configure message box correctly', () => {
      const view: Interoperability = {
        name: 'View Name',
        description: 'View Description',
        checked: false,
      } as Interoperability;

      component.openViewInformationModal(view);

      const config = euiMessageBoxService.openMessageBox.mock.calls[0][0];
      expect(config.hasDismissButton).toBe(false);
      expect(config.acceptLabel).toBe('OK');
    });
  });
});