import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { SelectDimensionsComponent } from './selectDimensions.component';
import { AssessmentService } from 'src/app/features/assessment.service';
import { DimensionService } from '../../dimension.service';
import { EuiMessageBoxService } from '@eui/components/eui-message-box';
import { BrowserDynamicTestingModule, platformBrowserDynamicTesting } from '@angular/platform-browser-dynamic/testing';
import { Interoperability } from '@shared/storage/interoperabilities';
import { Assessment, emptyAssessment } from '../../assessment';

describe('SelectDimensionsComponent', () => {
  let component: SelectDimensionsComponent;
  let assessmentService: jest.Mocked<AssessmentService>;
  let dimensionService: jest.Mocked<DimensionService>;
  let router: jest.Mocked<Router>;
  let euiMessageBoxService: jest.Mocked<EuiMessageBoxService>;

  const mockDimensions: Interoperability[] = [
    { id: '1', name: 'Dimension1', shortDescription: 'Short1', description: 'Description 1', checked: false, questions: [] } as Interoperability,
    { id: '2', name: 'Dimension2', shortDescription: 'Short2', description: 'Description 2', checked: false, questions: [] } as Interoperability,
    { id: '3', name: 'Dimension3', shortDescription: 'Short3', description: 'Description 3', checked: false, questions: [] } as Interoperability,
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
      getDimensionsLengthFromCurrentAssessment: jest.fn(() => 0),
      saveInLocalStorage: jest.fn(),
      setInteroperabilities: jest.fn(),
    };

    const dimensionServiceMock = {
      getDimensionList: jest.fn(() => [...mockDimensions]),
    };

    const routerMock = {
      navigate: jest.fn(),
    };

    const euiMessageBoxServiceMock = {
      openMessageBox: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [SelectDimensionsComponent],
      providers: [
        { provide: AssessmentService, useValue: assessmentServiceMock },
        { provide: DimensionService, useValue: dimensionServiceMock },
        { provide: Router, useValue: routerMock },
        { provide: EuiMessageBoxService, useValue: euiMessageBoxServiceMock },
      ],
    }).compileComponents();

    assessmentService = TestBed.inject(AssessmentService) as jest.Mocked<AssessmentService>;
    dimensionService = TestBed.inject(DimensionService) as jest.Mocked<DimensionService>;
    router = TestBed.inject(Router) as jest.Mocked<Router>;
    euiMessageBoxService = TestBed.inject(EuiMessageBoxService) as jest.Mocked<EuiMessageBoxService>;

    component = TestBed.createComponent(SelectDimensionsComponent).componentInstance;
  });

  describe('initialization', () => {
    it('should initialize with empty dimension list', () => {
      expect(component.dimensionList).toEqual([]);
    });
  });

  describe('ngOnInit', () => {
    it('should call getDimensionList from service', () => {
      component.ngOnInit();
      expect(dimensionService.getDimensionList).toHaveBeenCalled();
      expect(component.dimensionList).toEqual(mockDimensions);
    });

    it('should call getFromLocalStorage', () => {
      component.ngOnInit();
      expect(assessmentService.getFromLocalStorage).toHaveBeenCalled();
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

    it('should call setInteroperabilities with empty array', () => {
      assessmentService.getDescription.mockReturnValue('Test');
      assessmentService.getDimensionsLengthFromCurrentAssessment.mockReturnValue(0);

      component.ngOnInit();

      expect(assessmentService.setInteroperabilities).toHaveBeenCalledWith([]);
    });

    it('should clear dimensions array', () => {
      const mockAssessment: Assessment = {
        ...emptyAssessment,
        dimensions: [{ id: '1', name: 'Dim1', shortDescription: 'Short', checked: false, questions: [] } as Interoperability]
      };
      assessmentService.get.mockReturnValue(mockAssessment);
      assessmentService.getDescription.mockReturnValue('Test');
      assessmentService.getDimensionsLengthFromCurrentAssessment.mockReturnValue(0);

      component.ngOnInit();

      expect(mockAssessment.dimensions).toEqual([]);
    });

    it('should mark existing dimensions as checked', () => {
      const existingDimension: Interoperability = {
        id: '1',
        name: 'Dimension1',
        shortDescription: 'Short',
        description: 'Description 1',
        checked: false,
        questions: []
      };
      const mockAssessment: Assessment = {
        ...emptyAssessment,
        dimensions: [existingDimension]
      };

      assessmentService.get.mockReturnValue(mockAssessment);
      assessmentService.getDescription.mockReturnValue('Test');
      assessmentService.getDimensionsLengthFromCurrentAssessment.mockReturnValue(1);
      dimensionService.getDimensionList.mockReturnValue([
        { id: '1', name: 'Dimension1', shortDescription: 'Short', description: 'Description 1', checked: false, questions: [] } as Interoperability,
        { id: '2', name: 'Dimension2', shortDescription: 'Short', description: 'Description 2', checked: false, questions: [] } as Interoperability,
      ]);

      component.ngOnInit();

      expect(component.dimensionList[0].checked).toBe(true);
      expect(component.dimensionList[1].checked).toBe(false);
    });

    it('should handle multiple existing dimensions', () => {
      const mockAssessment: Assessment = {
        ...emptyAssessment,
        dimensions: [
          { id: '1', name: 'Dimension1', shortDescription: 'Short', description: 'Desc', checked: false, questions: [] } as Interoperability,
          { id: '2', name: 'Dimension2', shortDescription: 'Short', description: 'Desc', checked: false, questions: [] } as Interoperability,
        ]
      };

      assessmentService.get.mockReturnValue(mockAssessment);
      assessmentService.getDescription.mockReturnValue('Test');
      assessmentService.getDimensionsLengthFromCurrentAssessment.mockReturnValue(2);
      dimensionService.getDimensionList.mockReturnValue([
        { id: '1', name: 'Dimension1', shortDescription: 'Short', description: 'Description 1', checked: false, questions: [] } as Interoperability,
        { id: '2', name: 'Dimension2', shortDescription: 'Short', description: 'Description 2', checked: false, questions: [] } as Interoperability,
        { id: '3', name: 'Dimension3', shortDescription: 'Short', description: 'Description 3', checked: false, questions: [] } as Interoperability,
      ]);

      component.ngOnInit();

      expect(component.dimensionList[0].checked).toBe(true);
      expect(component.dimensionList[1].checked).toBe(true);
      expect(component.dimensionList[2].checked).toBe(false);
    });
  });

  describe('onNavigateBack', () => {
    it('should navigate to editor/starting', () => {
      component.onNavigateBack();
      expect(router.navigate).toHaveBeenCalledWith(['editor/starting']);
    });
  });

  describe('checkDimensions', () => {
    it('should return true if at least one dimension is checked', () => {
      component.dimensionList = [
        { id: '1', name: 'Dimension1', shortDescription: 'Short', description: 'Description 1', checked: false, questions: [] } as Interoperability,
        { id: '2', name: 'Dimension2', shortDescription: 'Short', description: 'Description 2', checked: true, questions: [] } as Interoperability,
      ];

      expect(component.checkDimensions()).toBe(true);
    });

    it('should return false if no dimensions are checked', () => {
      component.dimensionList = [
        { id: '1', name: 'Dimension1', shortDescription: 'Short', description: 'Description 1', checked: false, questions: [] } as Interoperability,
        { id: '2', name: 'Dimension2', shortDescription: 'Short', description: 'Description 2', checked: false, questions: [] } as Interoperability,
      ];

      expect(component.checkDimensions()).toBe(false);
    });

    it('should return false if dimension list is empty', () => {
      component.dimensionList = [];

      expect(component.checkDimensions()).toBe(false);
    });

    it('should return true if all dimensions are checked', () => {
      component.dimensionList = [
        { id: '1', name: 'Dimension1', shortDescription: 'Short', description: 'Description 1', checked: true, questions: [] } as Interoperability,
        { id: '2', name: 'Dimension2', shortDescription: 'Short', description: 'Description 2', checked: true, questions: [] } as Interoperability,
      ];

      expect(component.checkDimensions()).toBe(true);
    });
  });

  describe('setData', () => {
    it('should add checked dimensions to assessment', () => {
      const mockAssessment: Assessment = { ...emptyAssessment };
      assessmentService.get.mockReturnValue(mockAssessment);
      assessmentService.getDimensionsLengthFromCurrentAssessment.mockReturnValue(1);

      component.dimensionList = [
        { id: '1', name: 'Dimension1', shortDescription: 'Short', description: 'Description 1', checked: true, questions: [] } as Interoperability,
        { id: '2', name: 'Dimension2', shortDescription: 'Short', description: 'Description 2', checked: false, questions: [] } as Interoperability,
      ];

      component.setData();

      expect(mockAssessment.dimensions.length).toBe(1);
      expect(mockAssessment.dimensions[0].name).toBe('Dimension1');
    });

    it('should save assessment in local storage', () => {
      const mockAssessment: Assessment = { ...emptyAssessment };
      assessmentService.get.mockReturnValue(mockAssessment);
      assessmentService.getDimensionsLengthFromCurrentAssessment.mockReturnValue(0);

      component.dimensionList = [];

      component.setData();

      expect(assessmentService.saveInLocalStorage).toHaveBeenCalled();
    });

    it('should navigate to criteria page if at least one dimension is selected', () => {
      const mockAssessment: Assessment = { ...emptyAssessment };
      assessmentService.get.mockReturnValue(mockAssessment);
      assessmentService.getDimensionsLengthFromCurrentAssessment.mockReturnValue(1);

      component.dimensionList = [
        { id: '1', name: 'Dimension1', shortDescription: 'Short', description: 'Description 1', checked: true, questions: [] } as Interoperability,
      ];

      component.setData();

      expect(router.navigate).toHaveBeenCalledWith(['/editor/criteria']);
    });

    it('should not navigate if no dimensions are selected', () => {
      const mockAssessment: Assessment = { ...emptyAssessment };
      assessmentService.get.mockReturnValue(mockAssessment);
      assessmentService.getDimensionsLengthFromCurrentAssessment.mockReturnValue(0);

      component.dimensionList = [
        { id: '1', name: 'Dimension1', shortDescription: 'Short', description: 'Description 1', checked: false, questions: [] } as Interoperability,
      ];

      component.setData();

      expect(router.navigate).not.toHaveBeenCalled();
    });

    it('should add multiple checked dimensions to assessment', () => {
      const mockAssessment: Assessment = { ...emptyAssessment };
      assessmentService.get.mockReturnValue(mockAssessment);
      assessmentService.getDimensionsLengthFromCurrentAssessment.mockReturnValue(2);

      component.dimensionList = [
        { id: '1', name: 'Dimension1', shortDescription: 'Short', description: 'Description 1', checked: true, questions: [] } as Interoperability,
        { id: '2', name: 'Dimension2', shortDescription: 'Short', description: 'Description 2', checked: true, questions: [] } as Interoperability,
        { id: '3', name: 'Dimension3', shortDescription: 'Short', description: 'Description 3', checked: false, questions: [] } as Interoperability,
      ];

      component.setData();

      expect(mockAssessment.dimensions.length).toBe(4);
    });
  });

  describe('openDimensionInformationModal', () => {
    it('should open message box with dimension information', () => {
      const dimension: Interoperability = {
        id: '1',
        name: 'Test Dimension',
        shortDescription: 'Short',
        description: 'Test Description',
        checked: false,
        questions: []
      } as Interoperability;

      component.openDimensionInformationModal(dimension);

      expect(euiMessageBoxService.openMessageBox).toHaveBeenCalled();
      const config = euiMessageBoxService.openMessageBox.mock.calls[0][0];
      expect(config.title).toBe('Test Dimension');
      expect(config.content).toBe('Test Description');
    });

    it('should configure message box correctly', () => {
      const dimension: Interoperability = {
        id: '1',
        name: 'Dimension Name',
        shortDescription: 'Short',
        description: 'Dimension Description',
        checked: false,
        questions: []
      } as Interoperability;

      component.openDimensionInformationModal(dimension);

      const config = euiMessageBoxService.openMessageBox.mock.calls[0][0];
      expect(config.hasDismissButton).toBe(false);
      expect(config.acceptLabel).toBe('OK');
    });
  });
});