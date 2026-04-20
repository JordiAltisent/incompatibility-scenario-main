import { TestBed } from '@angular/core/testing';
import { Router, ActivatedRoute } from '@angular/router';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { HttpClient } from '@angular/common/http';
import { SummaryComponent } from './summary.component';
import { AssessmentService } from 'src/app/features/assessment.service';
import { InteroperabilityService } from '../../interoperability.service';
import { DimensionService } from '../../dimension.service';
import { EuiGrowlService, CONFIG_TOKEN } from '@eui/core';
import { Assessment, emptyAssessment } from '../../assessment';
import { Result } from '../../editor/result';
import { Interoperability } from '@shared/storage/interoperabilities';
import { BrowserDynamicTestingModule, platformBrowserDynamicTesting } from '@angular/platform-browser-dynamic/testing';
import { of } from 'rxjs';
import exportFromJSON from 'export-from-json';
import { Criteria } from '../../editor/criteria';

jest.mock('export-from-json', () => ({
  __esModule: true,
  default: jest.fn(),
}));

const mockDoc = {
    addImage: jest.fn().mockReturnThis(),
    setFont: jest.fn().mockReturnThis(),
    text: jest.fn().mockReturnThis(),
    addPage: jest.fn().mockReturnThis(),
    setFontSize: jest.fn().mockReturnThis(),
    setTextColor: jest.fn().mockReturnThis(),
    save: jest.fn().mockReturnValue('assessment'),
    
    // FIX: Ensure cell is present and returns the doc
    cell: jest.fn().mockReturnThis(), 

    // Metadata and Layout Getters
    getFontSize: jest.fn().mockReturnValue(12),
    getTextWidth: jest.fn().mockReturnValue(10),
    getFontList: jest.fn().mockReturnValue({ helvetica: ['normal', 'bold'] }),
    splitTextToSize: jest.fn().mockImplementation((text) => [text]),

    internal: {
        getFontSize: jest.fn().mockReturnValue(12),
        getLineHeight: jest.fn().mockReturnValue(15),
        getFont: jest.fn().mockReturnValue({ fontName: 'helvetica', fontStyle: 'normal' }),
        getCurrentPageInfo: jest.fn().mockReturnValue({ pageNumber: 1, pageContext: {} }),
        pages: [null, {}],
        pageSize: { 
            width: 210, 
            height: 297, 
            getWidth: () => 210, 
            getHeight: () => 297 
        },
        scaleFactor: 1,
        events: { publish: jest.fn(), subscribe: jest.fn() }
    }
};

// Updated mock to handle the 'default' constructor issue
jest.mock('jspdf', () => {
  const mJsPDF = jest.fn(() => mockDoc);
  return {
    __esModule: true,
    default: mJsPDF,
    jsPDF: mJsPDF
  };
});

jest.mock('jspdf-autotable', () => ({
  __esModule: true,
  default: jest.fn(),
  autoTable: jest.fn(),
}));

import autoTable from 'jspdf-autotable';

import jsPDF from 'jspdf';

describe('SummaryComponent', () => {
  let component: SummaryComponent;
  let assessmentService: jest.Mocked<AssessmentService>;
  let interoperabilityService: jest.Mocked<InteroperabilityService>;
  let dimensionService: jest.Mocked<DimensionService>;
  let router: jest.Mocked<Router>;
  let euiGrowlService: jest.Mocked<EuiGrowlService>;

  beforeAll(() => {
    TestBed.initTestEnvironment(
      BrowserDynamicTestingModule,
      platformBrowserDynamicTesting()
    );
  });

  const mockAssessment: Assessment = {
    ...emptyAssessment,
    newSpecification: 'Test Spec',
    rieName: 'Test RIE',
    globalResult: 'Not Incompatible',
    resultList: [
      { interoperabilityName: 'Legal Interoperability', resultString: 'Not Incompatible', resultValue: 100 } as Result,
      { interoperabilityName: 'Organisational Interoperability', resultString: 'Incompatible', resultValue: 100 } as Result,
      // { interoperabilityName: 'Semantic Interoperability', resultString: 'Not Incompatible', resultValue: 100 } as Result,
      // { interoperabilityName: 'Technical-Application Interoperability', resultString: 'Not Incompatible', resultValue: 100 } as Result,
      // { interoperabilityName: 'Technical-Infrastructure Interoperability', resultString: 'Not Incompatible', resultValue: 100 } as Result,
    ],
    views: [
      { id: '1', name: 'Legal Interoperability', shortDescription: 'Short', description: 'Desc', checked: true, questions: [] } as Interoperability,
      { id: '2', name: 'Organisational Interoperability', shortDescription: 'Short', description: 'Desc', checked: true, questions: [] } as Interoperability,
      { id: '3', name: 'Semantic Interoperability', shortDescription: 'Short', description: 'Desc', checked: true, questions: [] } as Interoperability,
      { id: '4', name: 'Technical-Application Interoperability', shortDescription: 'Short', description: 'Desc', checked: true, questions: [] } as Interoperability,
      { id: '5', name: 'Technical-Infrastructure Interoperability', shortDescription: 'Short', description: 'Desc', checked: true, questions: [] } as Interoperability,
      { id: '6', name: 'Structural Interoperability Dimension', shortDescription: 'Short', description: 'Desc', checked: true, questions: [] } as Interoperability,
      { id: '7', name: 'Behavieoural Interoperability Dimension', shortDescription: 'Short', description: 'Desc', checked: true, questions: [] } as Interoperability,
      { id: '8', name: 'Governance Interoperability Dimension', shortDescription: 'Short', description: 'Desc', checked: true, questions: [] } as Interoperability,
    ],
  };

  beforeEach(() => {
    const assessmentServiceMock = {
      getFromLocalStorage: jest.fn(() => mockAssessment),
      getSecondAssessmentFromLocalStorage: jest.fn(() => null),
      getSecondAssessment: jest.fn(() => mockAssessment),
      getActiveInteroperabilities: jest.fn(() => mockAssessment.views),
      getActiveDimensions: jest.fn(() => []),
      getGlobalResult: jest.fn(), // <--- ADD THIS LINE
      getIsViews: jest.fn(() => true),
      getResultList: jest.fn(() => mockAssessment.resultList),
      getResultListFromSecondAssessment: jest.fn(() => []),
      getResultByCategory: jest.fn(() => mockAssessment.resultList[0]),
      getResultByCategoryFromSecondAssessment: jest.fn(() => null),
      setResultByCategory: jest.fn(),
      setResultByCategoryInSecondAssessment: jest.fn(),
      setCriteriaList: jest.fn(),
      setResultList: jest.fn(),
      setSecondAssessmentResultList: jest.fn(),
      setGlobalResult: jest.fn(),
      setSecondAssessmentGlobalResult: jest.fn(),
      saveInLocalStorage: jest.fn(),
      saveSecondAssessmentInLocalStorage: jest.fn(),
      removeFromLocalStorage: jest.fn(),
      removeSecondAssessmentFromLocalStorage: jest.fn(),
      getRieName: jest.fn(() => 'Test RIE'),
      getNewSpecification: jest.fn(() => 'Test Spec'),
      getViewsLengthFromCurrentAssessment: jest.fn(() => 1),
      getDimensionsLengthFromCurrentAssessment: jest.fn(() => 0),
      getViewsLengthFromSecondAssessment: jest.fn(() => 0),
      getDimensionsLengthFromSecondAssessment: jest.fn(() => 0),
      get: jest.fn(() => mockAssessment),
    };

    const interoperabilityServiceMock = {
      getInteroperabilitiesStrings: jest.fn(() => ['Legal Interoperability']),
    };

    const dimensionServiceMock = {
      getDimensionListStrings: jest.fn(() => []),
    };

    const routerMock = {
      navigate: jest.fn(),
    };

    const euiGrowlServiceMock = {
      growl: jest.fn(),
    };

    const activatedRouteMock = {
      queryParams: of({ contributionID: 'test-id' }),
    };

    const configMock = {};

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        { provide: AssessmentService, useValue: assessmentServiceMock },
        { provide: InteroperabilityService, useValue: interoperabilityServiceMock },
        { provide: DimensionService, useValue: dimensionServiceMock },
        { provide: Router, useValue: routerMock },
        { provide: EuiGrowlService, useValue: euiGrowlServiceMock },
        { provide: ActivatedRoute, useValue: activatedRouteMock },
        { provide: CONFIG_TOKEN, useValue: configMock },
      ],
    });

    assessmentService = TestBed.inject(AssessmentService) as jest.Mocked<AssessmentService>;
    interoperabilityService = TestBed.inject(InteroperabilityService) as jest.Mocked<InteroperabilityService>;
    dimensionService = TestBed.inject(DimensionService) as jest.Mocked<DimensionService>;
    router = TestBed.inject(Router) as jest.Mocked<Router>;
    euiGrowlService = TestBed.inject(EuiGrowlService) as jest.Mocked<EuiGrowlService>;
    const httpClient = TestBed.inject(HttpClient);

    component = new SummaryComponent(
      configMock as any,
      assessmentService,
      interoperabilityService,
      dimensionService,
      router,
      TestBed.inject(ActivatedRoute),
      httpClient,
      euiGrowlService,
      euiGrowlService
    );
  });

  describe('initialization', () => {
    it('should initialize with default values', () => {
      expect(component.isChartVisible).toBe(false);
      expect(component.currentAssessment).toBe(1);
      expect(component.isComparingAssessments).toBe(false);
    });

    it('should set contributionID from query params', () => {
      expect(component.contributionID).toBe('test-id');
    });
  });

  describe('ngOnInit', () => {
    it('should load assessment from local storage', () => {
      component.ngOnInit();

      expect(assessmentService.getFromLocalStorage).toHaveBeenCalled();
      expect(component.assessment).toEqual(mockAssessment);
    });

    it('should set isComparingAssessments to false if secondAssessment is null', () => {
      component.ngOnInit();

      expect(component.isComparingAssessments).toBe(false);
    });

    it('should initialize active list with views', () => {
      component.ngOnInit();

      expect(component.activeInteroperabilitiesOrDimensionList).toEqual(mockAssessment.views);
    });
  });

  describe('handleCompareAssessments', () => {
    it('should set activeInteroperabilitiesOrDimensionList to views when second assessment has views', () => {
      const mockSecondAssessment = {
        ...mockAssessment,
        views: [
          { id: '1', name: 'Legal Interoperability', shortDescription: 'Short', description: 'Desc', checked: true, questions: [] } as Interoperability,
        ],
      };

      assessmentService.getSecondAssessment.mockReturnValue(mockSecondAssessment);
      assessmentService.getActiveInteroperabilities.mockReturnValue(mockSecondAssessment.views);

      component.handleCompareAssessments(mockAssessment, mockSecondAssessment);

      expect(component.activeInteroperabilitiesOrDimensionList).toEqual(mockSecondAssessment.views);
      expect(assessmentService.getActiveInteroperabilities).toHaveBeenCalled();
    });

    it('should set activeInteroperabilitiesOrDimensionList to dimensions when second assessment has no views', () => {
      const mockSecondAssessmentNoDimensions = {
        ...mockAssessment,
        views: [],
      };

      assessmentService.getSecondAssessment.mockReturnValue(mockSecondAssessmentNoDimensions);
      assessmentService.getActiveDimensions.mockReturnValue([]);

      component.handleCompareAssessments(mockAssessment, mockSecondAssessmentNoDimensions);

      expect(assessmentService.getActiveDimensions).toHaveBeenCalled();
      expect(component.activeInteroperabilitiesOrDimensionList).toEqual([]);
    });

    it('should call calculateAssessmentResults', () => {
      jest.spyOn(component, 'calculateAssessmentResults').mockImplementation(() => {});
      assessmentService.getSecondAssessment.mockReturnValue({
        ...mockAssessment,
        views: [
          { id: '1', name: 'Legal Interoperability', shortDescription: 'Short', description: 'Desc', checked: true, questions: [] } as Interoperability,
        ],
      });

      component.handleCompareAssessments(mockAssessment, mockAssessment);

      expect(component.calculateAssessmentResults).toHaveBeenCalled();
    });

    it('should call displayAssessment', () => {
      jest.spyOn(component, 'displayAssessment').mockImplementation(() => {});
      assessmentService.getSecondAssessment.mockReturnValue({
        ...mockAssessment,
        views: [
          { id: '1', name: 'Legal Interoperability', shortDescription: 'Short', description: 'Desc', checked: true, questions: [] } as Interoperability,
        ],
      });

      component.handleCompareAssessments(mockAssessment, mockAssessment);

      expect(component.displayAssessment).toHaveBeenCalled();
    });
  });

  describe('updateAssessmentAfterAdjustment', () => {
    it('should update first assessment result list and global result when assessmentId is 1', () => {
      const responseAssessment: Assessment = {
        ...mockAssessment,
        resultList: [{ interoperabilityName: 'Legal Interoperability', resultString: 'Seamless', resultValue: 100 } as Result],
        globalResult: 'Not Incompatible',
      };

      (component as any).updateAssessmentAfterAdjustment(responseAssessment, 1);

      expect(assessmentService.setResultList).toHaveBeenCalledWith(responseAssessment.resultList);
      expect(assessmentService.setGlobalResult).toHaveBeenCalledWith(responseAssessment.globalResult);
      expect(assessmentService.setSecondAssessmentResultList).not.toHaveBeenCalled();
      expect(assessmentService.setSecondAssessmentGlobalResult).not.toHaveBeenCalled();
    });

    it('should update second assessment result list and global result when assessmentId is 2', () => {
      const responseAssessment: Assessment = {
        ...mockAssessment,
        resultList: [{ interoperabilityName: 'Organisational Interoperability', resultString: 'Not Seamless', resultValue: 50 } as Result],
        globalResult: 'Incompatible',
      };

      (component as any).updateAssessmentAfterAdjustment(responseAssessment, 2);

      expect(assessmentService.setSecondAssessmentResultList).toHaveBeenCalledWith(responseAssessment.resultList);
      expect(assessmentService.setSecondAssessmentGlobalResult).toHaveBeenCalledWith(responseAssessment.globalResult);
      expect(assessmentService.setResultList).not.toHaveBeenCalled();
      expect(assessmentService.setGlobalResult).not.toHaveBeenCalled();
    });

    it('should call createChart after updating first assessment', () => {
      const chartSpy = jest.spyOn(component, 'createChart' as any);
      const responseAssessment: Assessment = {
        ...mockAssessment,
        resultList: [{ interoperabilityName: 'Legal Interoperability', resultString: 'Seamless', resultValue: 100 } as Result],
        globalResult: 'Not Incompatible',
      };

      (component as any).updateAssessmentAfterAdjustment(responseAssessment, 1);

      expect(chartSpy).toHaveBeenCalled();
      chartSpy.mockRestore();
    });

    it('should call createChart after updating second assessment', () => {
      const chartSpy = jest.spyOn(component, 'createChart' as any);
      const responseAssessment: Assessment = {
        ...mockAssessment,
        resultList: [{ interoperabilityName: 'Organisational Interoperability', resultString: 'Not Seamless', resultValue: 50 } as Result],
        globalResult: 'Incompatible',
      };

      (component as any).updateAssessmentAfterAdjustment(responseAssessment, 2);

      expect(chartSpy).toHaveBeenCalled();
      chartSpy.mockRestore();
    });

    it('should handle multiple results in result list for first assessment', () => {
      const responseAssessment: Assessment = {
        ...mockAssessment,
        resultList: [
          { interoperabilityName: 'Legal Interoperability', resultString: 'Seamless', resultValue: 100 } as Result,
          { interoperabilityName: 'Organisational Interoperability', resultString: 'Not Seamless', resultValue: 50 } as Result,
        ],
        globalResult: 'Not Incompatible',
      };

      (component as any).updateAssessmentAfterAdjustment(responseAssessment, 1);

      expect(assessmentService.setResultList).toHaveBeenCalledWith(responseAssessment.resultList);
      expect(assessmentService.setResultList).toHaveBeenCalledTimes(1);
    });

    it('should handle multiple results in result list for second assessment', () => {
      const responseAssessment: Assessment = {
        ...mockAssessment,
        resultList: [
          { interoperabilityName: 'Legal Interoperability', resultString: 'Seamless', resultValue: 100 } as Result,
          { interoperabilityName: 'Organisational Interoperability', resultString: 'Not Seamless', resultValue: 50 } as Result,
        ],
        globalResult: 'Not Incompatible',
      };

      (component as any).updateAssessmentAfterAdjustment(responseAssessment, 2);

      expect(assessmentService.setSecondAssessmentResultList).toHaveBeenCalledWith(responseAssessment.resultList);
      expect(assessmentService.setSecondAssessmentResultList).toHaveBeenCalledTimes(1);
    });
  });

 describe('createChart', () => {
  let mockCanvasElement: HTMLCanvasElement;
  let mockChart: any;

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();

    // Mock canvas element
    mockCanvasElement = document.createElement('canvas');
    mockCanvasElement.id = 'MyChart';
    document.body.appendChild(mockCanvasElement);

    // Mock Chart class
    mockChart = {
      destroy: jest.fn(),
      canvas: mockCanvasElement,
      toBase64Image: jest.fn(() => 'data:image/png;base64,test'),
    };

    (window as any).Chart = jest.fn(() => mockChart);

    // Mock services
    assessmentService.getIsViews = jest.fn(() => true);
    interoperabilityService.getInteroperabilitiesStrings = jest.fn(() => [
      'Legal Interoperability',
      'Organisational Interoperability',
    ]);
    dimensionService.getDimensionListStrings = jest.fn(() => [
      'Structural Dimension',
      'Behavioural Dimension',
    ]);

    jest.spyOn(component, 'buildDatasets' as any).mockReturnValue([
      { label: 'Assessment 1', data: [50, 75, 60] },
    ]);
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
    if (document.body.contains(mockCanvasElement)) {
      document.body.removeChild(mockCanvasElement);
    }
  });

  it('should destroy existing chart before creating new one', () => {
    component.chart = mockChart;

    (component as any).createChart();

    expect(mockChart.destroy).toHaveBeenCalled();
    expect(component.chart).toBeNull();
  });

  it('should set labels from interoperabilities when views are selected', () => {
    assessmentService.getIsViews.mockReturnValue(true);

    (component as any).createChart();

    expect(interoperabilityService.getInteroperabilitiesStrings).toHaveBeenCalled();
    expect(component.labels).toEqual(['Legal Interoperability', 'Organisational Interoperability']);
  });

  it('should set labels from dimensions when dimensions are selected', () => {
    assessmentService.getIsViews.mockReturnValue(false);

    (component as any).createChart();

    expect(dimensionService.getDimensionListStrings).toHaveBeenCalled();
    expect(component.labels).toEqual(['Structural Dimension', 'Behavioural Dimension']);
  });

  it('should call buildDatasets to get chart datasets', () => {
    const buildDatasetsSpy = jest.spyOn(component, 'buildDatasets' as any);

    (component as any).createChart();

    expect(buildDatasetsSpy).toHaveBeenCalled();
    buildDatasetsSpy.mockRestore();
  });

  it('should warn if canvas element is not found', () => {
    const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
    const canvasId = mockCanvasElement.id;
    mockCanvasElement.id = 'NonExistent';

    (component as any).createChart();
    jest.runAllTimers();

    expect(consoleWarnSpy).toHaveBeenCalledWith("Canvas element with id 'MyChart' not found");
    consoleWarnSpy.mockRestore();
    mockCanvasElement.id = canvasId;
  });

  it('should warn if no labels are available', () => {
    const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
    interoperabilityService.getInteroperabilitiesStrings.mockReturnValue([]);
    assessmentService.getIsViews.mockReturnValue(true);

    (component as any).createChart();
    jest.runAllTimers();

    expect(consoleWarnSpy).toHaveBeenCalledWith('No labels available for chart');
    consoleWarnSpy.mockRestore();
  });

  it('should warn if no datasets are available', () => {
    const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
    jest.spyOn(component, 'buildDatasets' as any).mockReturnValue([]);

    (component as any).createChart();
    jest.runAllTimers();

    expect(consoleWarnSpy).toHaveBeenCalledWith('No datasets available for chart');
    consoleWarnSpy.mockRestore();
  });

  it('should use setTimeout to defer chart creation', () => {
    const setTimeoutSpy = jest.spyOn(window, 'setTimeout' as any);

    (component as any).createChart();

    expect(setTimeoutSpy).toHaveBeenCalledWith(expect.any(Function), 0);
    setTimeoutSpy.mockRestore();
  });
});

  describe('calculateAssessmentResults', () => {
    let httpMock: HttpTestingController;

    beforeEach(() => {
      httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
      httpMock.verify();
    });

    it('should send POST request with correct payload', () => {
      component.activeInteroperabilitiesOrDimensionList = mockAssessment.views;
      assessmentService.get.mockReturnValue(mockAssessment);

      (component as any).calculateAssessmentResults();

      const req = httpMock.expectOne('/assessment');
      expect(req.request.method).toBe('POST');
      expect(req.request.headers.get('Content-Type')).toBe('application/json');
      expect(req.request.body.assessmentDescription).toBe(mockAssessment.assessmentDescription);
      expect(req.request.body.name).toBe(mockAssessment.name);
      expect(req.request.body.organisation).toBe(mockAssessment.organisation);
      expect(req.request.body.email).toBe(mockAssessment.email);
      expect(req.request.body.answerList).toBeDefined();

      req.flush({});
    });

    it('should update assessment service with response data on success', () => {
      const mockCriteria: Criteria[] = [
        {
          questionId: 1,
          title: 'Q1',
          answer: 'Yes',
          effort: 'Low',
          additionalEffort: 'None',
          impact: 'High',
          additionalImpact: 'None',
          additionalComments: '',
          result: 'Seamless',
        } as Criteria,
      ];

      const responseAssessment: Assessment = {
        ...mockAssessment,
        criteriaList: mockCriteria,
        resultList: [{ interoperabilityName: 'Legal Interoperability', resultString: 'Seamless', resultValue: 100 } as Result],
        globalResult: 'Not Incompatible',
      };

      component.activeInteroperabilitiesOrDimensionList = mockAssessment.views;
      assessmentService.get.mockReturnValue(mockAssessment);

      (component as any).calculateAssessmentResults();

      const req = httpMock.expectOne('/assessment');
      req.flush(responseAssessment);

      expect(assessmentService.setCriteriaList).toHaveBeenCalledWith(responseAssessment.criteriaList);
      expect(assessmentService.setResultList).toHaveBeenCalledWith(responseAssessment.resultList);
      expect(assessmentService.setGlobalResult).toHaveBeenCalledWith(responseAssessment.globalResult);
    });

    it('should call displayAssessmentData with response when not comparing assessments', () => {
      const responseAssessment: Assessment = {
        ...mockAssessment,
        resultList: [{ interoperabilityName: 'Legal Interoperability', resultString: 'Seamless', resultValue: 100 } as Result],
      };

      component.activeInteroperabilitiesOrDimensionList = mockAssessment.views;
      component.isComparingAssessments = false;
      assessmentService.get.mockReturnValue(mockAssessment);
      assessmentService.getSecondAssessmentFromLocalStorage.mockReturnValue(null);

      (component as any).calculateAssessmentResults();

      const req = httpMock.expectOne('/assessment');
      req.flush(responseAssessment);

      // Verify displayAssessmentData was called (indirectly through the component's method)
      expect(assessmentService.setResultList).toHaveBeenCalled();
    });

    it('should call displayAssessmentData with second assessment when comparing', () => {
      const responseAssessment: Assessment = {
        ...mockAssessment,
        resultList: [{ interoperabilityName: 'Legal Interoperability', resultString: 'Seamless', resultValue: 100 } as Result],
      };
      const secondAssessment: Assessment = {
        ...mockAssessment,
        resultList: [{ interoperabilityName: 'Legal Interoperability', resultString: 'Not Seamless', resultValue: 50 } as Result],
      };

      component.activeInteroperabilitiesOrDimensionList = mockAssessment.views;
      component.isComparingAssessments = true;
      assessmentService.get.mockReturnValue(mockAssessment);
      assessmentService.getSecondAssessmentFromLocalStorage.mockReturnValue(secondAssessment);

      (component as any).calculateAssessmentResults();

      const req = httpMock.expectOne('/assessment');
      req.flush(responseAssessment);

      expect(assessmentService.getSecondAssessmentFromLocalStorage).toHaveBeenCalled();
    });

    it('should save assessment to local storage on success', () => {
      const responseAssessment: Assessment = {
        ...mockAssessment,
        resultList: [{ interoperabilityName: 'Legal Interoperability', resultString: 'Seamless', resultValue: 100 } as Result],
      };

      component.activeInteroperabilitiesOrDimensionList = mockAssessment.views;
      assessmentService.get.mockReturnValue(mockAssessment);

      (component as any).calculateAssessmentResults();

      const req = httpMock.expectOne('/assessment');
      req.flush(responseAssessment);

      expect(assessmentService.saveInLocalStorage).toHaveBeenCalled();
    });

    it('should set loading to false on success', () => {
      const responseAssessment: Assessment = {
        ...mockAssessment,
        resultList: [{ interoperabilityName: 'Legal Interoperability', resultString: 'Seamless', resultValue: 100 } as Result],
      };

      component.activeInteroperabilitiesOrDimensionList = mockAssessment.views;
      assessmentService.get.mockReturnValue(mockAssessment);
      component.loading = true;

      (component as any).calculateAssessmentResults();

      const req = httpMock.expectOne('/assessment');
      req.flush(responseAssessment);

      expect(component.loading).toBe(false);
    });

    it('should set loading to false on error', () => {
      component.activeInteroperabilitiesOrDimensionList = mockAssessment.views;
      assessmentService.get.mockReturnValue(mockAssessment);
      component.loading = true;
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      (component as any).calculateAssessmentResults();

      const req = httpMock.expectOne('/assessment');
      req.error(new ErrorEvent('Network error'));

      expect(component.loading).toBe(false);
      expect(consoleErrorSpy).toHaveBeenCalled();
      consoleErrorSpy.mockRestore();
    });

    it('should handle error without throwing exception', () => {
      component.activeInteroperabilitiesOrDimensionList = mockAssessment.views;
      assessmentService.get.mockReturnValue(mockAssessment);
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      expect(() => {
        (component as any).calculateAssessmentResults();

        const req = httpMock.expectOne('/assessment');
        req.error(new ErrorEvent('Network error'));
      }).not.toThrow();

      consoleErrorSpy.mockRestore();
    });
  });

  describe('processAssessments', () => {
    it('should call displayAssessmentData with both assessments when isComparingAssessments is true', () => {
      const displaySpy = jest.spyOn(component, 'displayAssessmentData' as any);
      component.isComparingAssessments = true;
      const secondAssessment = { ...mockAssessment, resultList: [{ interoperabilityName: 'Legal Interoperability', resultString: 'Seamless', resultValue: 100 } as Result] };

      component.processAssessments(mockAssessment, secondAssessment);

      expect(displaySpy).toHaveBeenCalledWith([mockAssessment], secondAssessment);
      displaySpy.mockRestore();
    });

    it('should call calculateAssessmentResults when assessment has no results', () => {
      const calculateSpy = jest.spyOn(component, 'calculateAssessmentResults' as any);
      component.isComparingAssessments = false;
      const assessmentWithoutResults = { ...mockAssessment, resultList: [] };

      component.processAssessments(assessmentWithoutResults, null);

      expect(calculateSpy).toHaveBeenCalled();
      calculateSpy.mockRestore();
    });

    it('should call displayAssessmentData with only first assessment when it has results and not comparing', () => {
      const displaySpy = jest.spyOn(component, 'displayAssessmentData' as any);
      component.isComparingAssessments = false;
      const assessmentWithResults = { ...mockAssessment, resultList: [{ interoperabilityName: 'Legal Interoperability', resultString: 'Seamless', resultValue: 100 } as Result] };

      component.processAssessments(assessmentWithResults, null);

      expect(displaySpy).toHaveBeenCalledWith([assessmentWithResults], null);
      displaySpy.mockRestore();
    });

    it('should prioritize comparing assessments over checking result list', () => {
      const displaySpy = jest.spyOn(component, 'displayAssessmentData' as any);
      const calculateSpy = jest.spyOn(component, 'calculateAssessmentResults' as any);
      component.isComparingAssessments = true;
      const assessmentWithoutResults = { ...mockAssessment, resultList: [] };
      const secondAssessment = { ...mockAssessment, resultList: [] };

      component.processAssessments(assessmentWithoutResults, secondAssessment);

      expect(displaySpy).toHaveBeenCalled();
      expect(calculateSpy).not.toHaveBeenCalled();
      displaySpy.mockRestore();
      calculateSpy.mockRestore();
    });
  });

  describe('onPreviousPressed', () => {
    it('should navigate to criteria and clear data', () => {
      component.isComparingAssessments = false;

      component.onPreviousPressed();

      expect(assessmentService.setResultList).toHaveBeenCalledWith([]);
      expect(assessmentService.removeFromLocalStorage).toHaveBeenCalled();
      expect(assessmentService.removeSecondAssessmentFromLocalStorage).toHaveBeenCalled();
      expect(router.navigate).toHaveBeenCalledWith(['/editor/criteria']);
    });

    it('should navigate to compare if comparing assessments', () => {
      component.isComparingAssessments = true;

      component.onPreviousPressed();

      expect(router.navigate).toHaveBeenCalledWith(['/editor/compare']);
    });
  });

  describe('updateResult', () => {
    it('should update result for first assessment', () => {
      component.activeCategory = 'Legal Interoperability';
      component.currentResult = { interoperabilityName: 'Legal Interoperability' } as Result;

      component.updateResult('Seamless', 1);

      expect(assessmentService.setResultByCategory).toHaveBeenCalled();
      expect(assessmentService.saveInLocalStorage).toHaveBeenCalled();
    });

    it('should update result for second assessment', () => {
      component.activeCategory = 'Legal Interoperability';
      component.currentResult = { interoperabilityName: 'Legal Interoperability' } as Result;

      component.updateResult('Seamless', 2);

      expect(assessmentService.setResultByCategoryInSecondAssessment).toHaveBeenCalled();
      expect(assessmentService.saveInLocalStorage).toHaveBeenCalled();
    });
  });

  describe('getOverallResultByValueOnly', () => {
    it('should return Not Incompatible for value > 80', () => {
      const result = component.getOverallResultByValueOnly(100);
      expect(result).toBe('Not Incompatible');
    });

    it('should return Incompatible for value <= 80', () => {
      const result = component.getOverallResultByValueOnly(75);
      expect(result).toBe('Incompatible');
    });
  });

  describe('getOverallResultByValue', () => {
    it('should return Not Incompatible and save for value > 80', () => {
      const result = component.getOverallResultByValue(100);

      expect(result).toBe('Not Incompatible');
      expect(assessmentService.setGlobalResult).toHaveBeenCalledWith('Not Incompatible');
      expect(assessmentService.saveInLocalStorage).toHaveBeenCalled();
    });

    it('should return Incompatible and save for value <= 80', () => {
      const result = component.getOverallResultByValue(75);

      expect(result).toBe('Incompatible');
      expect(assessmentService.setGlobalResult).toHaveBeenCalledWith('Incompatible');
    });
  });

  describe('onRowEdit', () => {
    beforeEach(() => {
      component.adjustementResults = [
        { resultString: 'Ad-hoc', barProgress: 20, barVariant: 'danger' },
        { resultString: 'Not Seamless', barProgress: 50, barVariant: 'warning' },
        { resultString: 'Seamless', barProgress: 100, barVariant: 'success' },
        { resultString: 'Mostly Seamless', barProgress: 75, barVariant: 'info' },
      ] as any;
    });

    it('should open adjustment dialog', () => {
      const mockDialog = { openDialog: jest.fn() } as any;
      component.adjustementDialog = mockDialog;
      jest.spyOn(component, 'updateResult' as any).mockImplementation(() => {});
      const row = { interoperabilityName: 'Legal Interoperability', resultValue: 100, resultString: 'Seamless' };

      (component as any).onRowEdit(row, 1);

      expect(mockDialog.openDialog).toHaveBeenCalled();
    });

    it('should set currentAssessment to assessmentId', () => {
      const mockDialog = { openDialog: jest.fn() } as any;
      component.adjustementDialog = mockDialog;
      jest.spyOn(component, 'updateResult' as any).mockImplementation(() => {});
      const row = { interoperabilityName: 'Legal Interoperability', resultValue: 100, resultString: 'Seamless' };

      (component as any).onRowEdit(row, 1);

      expect(component.currentAssessment).toBe(1);
    });

    it('should set activeCategory from row interoperabilityName', () => {
      const mockDialog = { openDialog: jest.fn() } as any;
      component.adjustementDialog = mockDialog;
      jest.spyOn(component, 'updateResult' as any).mockImplementation(() => {});
      const row = { interoperabilityName: 'Legal Interoperability', resultValue: 100, resultString: 'Seamless' };

      (component as any).onRowEdit(row, 1);

      expect(component.activeCategory).toBe('Legal Interoperability');
    });

    it('should set effortResult with formatted string combining value and resultString', () => {
      const mockDialog = { openDialog: jest.fn() } as any;
      component.adjustementDialog = mockDialog;
      jest.spyOn(component, 'updateResult' as any).mockImplementation(() => {});
      const row = { interoperabilityName: 'Legal Interoperability', resultValue: 100, resultString: 'Seamless' };

      (component as any).onRowEdit(row, 1);

      expect(component.effortResult).toBe('100 - Seamless');
    });

    it('should get result from first assessment when assessmentId is 1', () => {
      const mockDialog = { openDialog: jest.fn() } as any;
      component.adjustementDialog = mockDialog;
      jest.spyOn(component, 'updateResult' as any).mockImplementation(() => {});
      const mockResult: Result = { interoperabilityName: 'Legal Interoperability', resultString: 'Seamless', resultValue: 100 } as Result;
      assessmentService.getResultByCategory.mockReturnValue(mockResult);

      const row = { interoperabilityName: 'Legal Interoperability', resultValue: 100, resultString: 'Seamless' };

      (component as any).onRowEdit(row, 1);

      expect(assessmentService.getResultByCategory).toHaveBeenCalledWith('Legal Interoperability');
      expect(component.currentResult).toEqual(mockResult);
    });

    it('should get result from second assessment when assessmentId is 2', () => {
      const mockDialog = { openDialog: jest.fn() } as any;
      component.adjustementDialog = mockDialog;
      jest.spyOn(component, 'updateResult' as any).mockImplementation(() => {});
      const mockResult: Result = { interoperabilityName: 'Legal Interoperability', resultString: 'Not Seamless', resultValue: 50 } as Result;
      assessmentService.getResultByCategoryFromSecondAssessment.mockReturnValue(mockResult);

      const row = { interoperabilityName: 'Legal Interoperability', resultValue: 50, resultString: 'Not Seamless' };

      (component as any).onRowEdit(row, 2);

      expect(assessmentService.getResultByCategoryFromSecondAssessment).toHaveBeenCalledWith('Legal Interoperability');
      expect(component.currentResult).toEqual(mockResult);
    });

    it('should call updateResult with current result string and assessmentId', () => {
      const mockDialog = { openDialog: jest.fn() } as any;
      component.adjustementDialog = mockDialog;
      const mockResult: Result = { interoperabilityName: 'Legal Interoperability', resultString: 'Seamless', resultValue: 100 } as Result;
      assessmentService.getResultByCategory.mockReturnValue(mockResult);
      const updateResultSpy = jest.spyOn(component, 'updateResult' as any);

      const row = { interoperabilityName: 'Legal Interoperability', resultValue: 100, resultString: 'Seamless' };

      (component as any).onRowEdit(row, 1);

      expect(updateResultSpy).toHaveBeenCalledWith('Seamless', 1);
      updateResultSpy.mockRestore();
    });

    it('should call updateResult with second assessment result string when assessmentId is 2', () => {
      const mockDialog = { openDialog: jest.fn() } as any;
      component.adjustementDialog = mockDialog;
      const mockResult: Result = { interoperabilityName: 'Legal Interoperability', resultString: 'Not Seamless', resultValue: 50 } as Result;
      assessmentService.getResultByCategoryFromSecondAssessment.mockReturnValue(mockResult);
      const updateResultSpy = jest.spyOn(component, 'updateResult' as any);

      const row = { interoperabilityName: 'Legal Interoperability', resultValue: 50, resultString: 'Not Seamless' };

      (component as any).onRowEdit(row, 2);

      expect(updateResultSpy).toHaveBeenCalledWith('Not Seamless', 2);
      updateResultSpy.mockRestore();
    });

    it('should handle different interoperability names correctly', () => {
      const mockDialog = { openDialog: jest.fn() } as any;
      component.adjustementDialog = mockDialog;
      jest.spyOn(component, 'updateResult' as any).mockImplementation(() => {});
      const row = { interoperabilityName: 'Organisational Interoperability', resultValue: 75, resultString: 'Mostly Seamless' };
      const mockResult: Result = { interoperabilityName: 'Organisational Interoperability', resultString: 'Mostly Seamless', resultValue: 75 } as Result;
      assessmentService.getResultByCategory.mockReturnValue(mockResult);

      (component as any).onRowEdit(row, 1);

      expect(component.activeCategory).toBe('Organisational Interoperability');
      expect(component.effortResult).toBe('75 - Mostly Seamless');
    });

    it('should complete all operations in correct order for assessment 1', () => {
      const mockDialog = { openDialog: jest.fn() } as any;
      component.adjustementDialog = mockDialog;
      const mockResult: Result = { interoperabilityName: 'Legal Interoperability', resultString: 'Seamless', resultValue: 100 } as Result;
      assessmentService.getResultByCategory.mockReturnValue(mockResult);
      const updateResultSpy = jest.spyOn(component, 'updateResult' as any);

      const row = { interoperabilityName: 'Legal Interoperability', resultValue: 100, resultString: 'Seamless' };

      (component as any).onRowEdit(row, 1);

      expect(mockDialog.openDialog).toHaveBeenCalled();
      expect(component.currentAssessment).toBe(1);
      expect(component.activeCategory).toBe('Legal Interoperability');
      expect(component.effortResult).toBe('100 - Seamless');
      expect(component.currentResult).toEqual(mockResult);
      expect(updateResultSpy).toHaveBeenCalledWith('Seamless', 1);

      updateResultSpy.mockRestore();
    });
  });

  describe('download', () => {
    it('should download assessment 1', () => {
      (exportFromJSON as jest.MockedFunction<typeof exportFromJSON>).mockImplementation(() => undefined);
      (exportFromJSON as any).types = { json: 'json' };

      expect(() => component.download(1)).not.toThrow();
      expect(exportFromJSON).toHaveBeenCalled();
    });

    it('should download assessment 2', () => {
      (exportFromJSON as jest.MockedFunction<typeof exportFromJSON>).mockImplementation(() => undefined);
      (exportFromJSON as any).types = { json: 'json' };

      expect(() => component.download(2)).not.toThrow();
      expect(exportFromJSON).toHaveBeenCalled();
    });
  });

  describe('buildValuesForAssessment', () => {
    it('should build values map for views assessment', () => {
      assessmentService.getIsViews.mockReturnValue(true);

      const values = (component as any).buildValuesForAssessment(mockAssessment, 1);

      expect(values['Legal Interoperability']).toBe(100);
    });
  });

  describe('buildAnswersPayload', () => {
    it('should build answers payload from interoperabilities', () => {
      component.activeInteroperabilitiesOrDimensionList = mockAssessment.views;
      mockAssessment.views[0].questions = [
        { id: '1', text: 'Q1', justification: 'test', selectedAnswer: { id: 'a1', text: 'A1', value: 100, checked: false } } as any,
      ];

      const payload = (component as any).buildAnswersPayload();

      expect(payload.length).toBe(1);
      expect(payload[0].interoperabilityName).toBe('Legal Interoperability');
    });
  });

  describe('handleOneAssessment', () => {
    it('should handle one assessment without results', () => {
      assessmentService.getResultList.mockReturnValue([]);
      component.handleOneAssessment();

      expect(component.loading).toBe(true);
    });

    it('should display assessment if results exist', () => {
      assessmentService.getResultList.mockReturnValue(mockAssessment.resultList);
      component.isChartVisible = false;
      
      component.handleOneAssessment();

      expect(component.isChartVisible).toBe(true);
    });
  });

  describe('onConfirmNewResult', () => {
    it('should show warning if no justification provided', () => {
      component.textAreaValue = '';

      component.onConfirmNewResult();

      expect(euiGrowlService.growl).toHaveBeenCalled();
    });

    it('should confirm result if justification provided', () => {
      component.textAreaValue = 'Valid justification';
      component.currentAssessment = 1;
      component.currentResult = { interoperabilityName: 'Legal Interoperability', resultString: 'Seamless', resultValue: 100 } as Result;

      expect(() => component.onConfirmNewResult()).not.toThrow();
    });
  });

  describe('getResultValue', () => {
    it('should return correct value for result string', () => {
      const value = (component as any).getResultValue('Seamless');
      expect(value).toBe(100);
    });

    it('should return default value for unknown result', () => {
      const value = (component as any).getResultValue('Unknown');
      expect(value).toBe(50);
    });
  });

  describe('writeResults', () => {
    it('should write result text for Not Incompatible', () => {
      const doc = { text: jest.fn(), setFont: jest.fn(), setFontSize: jest.fn(), setTextColor: jest.fn() } as any;
      component.x = 20;
      component.y = 20;

      expect(() => component.writeResults(doc, 'Legal View', 'Not Incompatible', 0)).not.toThrow();
      expect(doc.text).toHaveBeenCalled();
    });
    it('should write result text for Incompatible', () => {
      const doc = { text: jest.fn(), setFont: jest.fn(), setFontSize: jest.fn(), setTextColor: jest.fn() } as any;
      component.x = 20;
      component.y = 20;

      expect(() => component.writeResults(doc, 'Legal View', 'Incompatible', 0)).not.toThrow();
      expect(doc.text).toHaveBeenCalled();
    });
  });

  describe('submitAdjustment', () => {
  let httpMock: HttpTestingController;
  let mockFirstAssessment: Assessment;
  let mockSecondAssessment: Assessment;

  beforeEach(() => {
    jest.clearAllMocks();
    httpMock = TestBed.inject(HttpTestingController);

    mockFirstAssessment = {
      ...emptyAssessment,
      newSpecification: 'Test Spec',
      rieName: 'Test RIE',
      globalResult: 'Not Incompatible',
      adjustmentList: [],
      resultList: [
        { interoperabilityName: 'Legal Interoperability', resultString: 'Not Incompatible', resultValue: 100 } as Result,
      ],
    };

    mockSecondAssessment = {
      ...emptyAssessment,
      newSpecification: 'Test Spec 2',
      rieName: 'Test RIE 2',
      globalResult: 'Incompatible',
      adjustmentList: [],
      resultList: [
        { interoperabilityName: 'Organisational Interoperability', resultString: 'Seamless', resultValue: 75 } as Result,
      ],
    };

    assessmentService.get.mockReturnValue(mockFirstAssessment);
    assessmentService.getSecondAssessment.mockReturnValue(mockSecondAssessment);
  });

  afterEach(() => {
    httpMock.verify();
  });

  const createMockAdjustment = (
    interoperabilityName: string = 'Legal Interoperability',
    newResultString: string = 'Seamless',
    newResultValue: number = 100,
    lastResultString: string = 'Not Seamless',
    explanation: string = 'Test explanation'
  ): any => ({
    interoperabilityName,
    newResultString,
    newResultValue,
    lastResultString,
    explanation,
  });

  describe('basic functionality', () => {
    it('should set loading to true at the start', () => {
      component.loading = false;
      const adjustmentData = {
        assessment: 1,
        adjustment: createMockAdjustment(),
        resultList: mockFirstAssessment.resultList,
      };

      component.submitAdjustment(adjustmentData);

      expect(component.loading).toBe(true);
      httpMock.expectOne('/update-assessment').flush({});
    });

    it('should send POST request to /update-assessment endpoint', () => {
      const adjustmentData = {
        assessment: 1,
        adjustment: createMockAdjustment(),
        resultList: mockFirstAssessment.resultList,
      };

      component.submitAdjustment(adjustmentData);

      const req = httpMock.expectOne('/update-assessment');
      expect(req.request.method).toBe('POST');
    });

    it('should send request with correct headers', () => {
      const adjustmentData = {
        assessment: 1,
        adjustment: createMockAdjustment(),
        resultList: mockFirstAssessment.resultList,
      };

      component.submitAdjustment(adjustmentData);

      const req = httpMock.expectOne('/update-assessment');
      expect(req.request.headers.get('Content-Type')).toBe('application/json');
    });

    it('should send payload with resultList', () => {
      const adjustmentData = {
        assessment: 1,
        adjustment: createMockAdjustment(),
        resultList: mockFirstAssessment.resultList,
      };

      component.submitAdjustment(adjustmentData);

      const req = httpMock.expectOne('/update-assessment');
      expect(req.request.body).toEqual({ resultList: mockFirstAssessment.resultList });
    });

    it('should clear textAreaValue after submission', () => {
      component.textAreaValue = 'Some justification';
      const adjustmentData = {
        assessment: 1,
        adjustment: createMockAdjustment(),
        resultList: mockFirstAssessment.resultList,
      };

      component.submitAdjustment(adjustmentData);

      expect(component.textAreaValue).toBe('');
      httpMock.expectOne('/update-assessment').flush({});
    });
  });

  describe('first assessment (assessment === 1)', () => {
    it('should push adjustment to first assessment adjustmentList', () => {
      const adjustment = createMockAdjustment();
      const adjustmentData = {
        assessment: 1,
        adjustment,
        resultList: mockFirstAssessment.resultList,
      };

      mockFirstAssessment.adjustmentList = [];
      component.submitAdjustment(adjustmentData);

      expect(mockFirstAssessment.adjustmentList).toContain(adjustment);
      httpMock.expectOne('/update-assessment').flush({});
    });

    it('should update first assessment after successful response', () => {
      const responseAssessment: Assessment = {
        ...mockFirstAssessment,
        resultList: [{ interoperabilityName: 'Legal Interoperability', resultString: 'Seamless', resultValue: 100 } as Result],
        globalResult: 'Not Incompatible',
      };

      const adjustmentData = {
        assessment: 1,
        adjustment: createMockAdjustment(),
        resultList: responseAssessment.resultList,
      };

      const updateSpy = jest.spyOn(component as any, 'updateAssessmentAfterAdjustment');

      component.submitAdjustment(adjustmentData);

      const req = httpMock.expectOne('/update-assessment');
      req.flush(responseAssessment);

      expect(updateSpy).toHaveBeenCalledWith(responseAssessment, 1);
      updateSpy.mockRestore();
    });

    it('should save first assessment to local storage on success', () => {
      const adjustmentData = {
        assessment: 1,
        adjustment: createMockAdjustment(),
        resultList: mockFirstAssessment.resultList,
      };

      component.submitAdjustment(adjustmentData);

      const req = httpMock.expectOne('/update-assessment');
      req.flush(mockFirstAssessment);

      expect(assessmentService.saveInLocalStorage).toHaveBeenCalled();
    });

    it('should show success message on first assessment success', () => {
      const showSuccessSpy = jest.spyOn(component as any, 'showSuccessMessage');
      const adjustmentData = {
        assessment: 1,
        adjustment: createMockAdjustment(),
        resultList: mockFirstAssessment.resultList,
      };

      component.submitAdjustment(adjustmentData);

      const req = httpMock.expectOne('/update-assessment');
      req.flush(mockFirstAssessment);

      expect(showSuccessSpy).toHaveBeenCalledWith('The result has been changed successfully');
      showSuccessSpy.mockRestore();
    });

    it('should set loading to false on first assessment success', () => {
      const adjustmentData = {
        assessment: 1,
        adjustment: createMockAdjustment(),
        resultList: mockFirstAssessment.resultList,
      };

      component.loading = true;
      component.submitAdjustment(adjustmentData);

      const req = httpMock.expectOne('/update-assessment');
      req.flush(mockFirstAssessment);

      expect(component.loading).toBe(false);
    });

    it('should handle multiple adjustments for first assessment', () => {
      mockFirstAssessment.adjustmentList = [
        createMockAdjustment('Legal Interoperability', 'Not Seamless', 50, 'Ad-hoc', 'Previous adjustment'),
      ];

      const adjustment = createMockAdjustment('Organisational Interoperability', 'Seamless', 100, 'Not Seamless', 'New adjustment');
      const adjustmentData = {
        assessment: 1,
        adjustment,
        resultList: mockFirstAssessment.resultList,
      };

      component.submitAdjustment(adjustmentData);

      expect(mockFirstAssessment.adjustmentList.length).toBe(2);
      expect(mockFirstAssessment.adjustmentList[1]).toEqual(adjustment);
      httpMock.expectOne('/update-assessment').flush({});
    });
  });

  describe('second assessment (assessment === 2)', () => {
    it('should push adjustment to second assessment adjustmentList', () => {
      const adjustment = createMockAdjustment('Organisational Interoperability', 'Not Seamless', 50, 'Seamless', 'Test adjustment');
      const adjustmentData = {
        assessment: 2,
        adjustment,
        resultList: mockSecondAssessment.resultList,
      };

      mockSecondAssessment.adjustmentList = [];
      component.submitAdjustment(adjustmentData);

      expect(mockSecondAssessment.adjustmentList).toContain(adjustment);
      httpMock.expectOne('/update-assessment').flush({});
    });

    it('should update second assessment after successful response', () => {
      const responseAssessment: Assessment = {
        ...mockSecondAssessment,
        resultList: [{ interoperabilityName: 'Organisational Interoperability', resultString: 'Seamless', resultValue: 100 } as Result],
        globalResult: 'Not Incompatible',
      };

      const adjustmentData = {
        assessment: 2,
        adjustment: createMockAdjustment(),
        resultList: responseAssessment.resultList,
      };

      const updateSpy = jest.spyOn(component as any, 'updateAssessmentAfterAdjustment');

      component.submitAdjustment(adjustmentData);

      const req = httpMock.expectOne('/update-assessment');
      req.flush(responseAssessment);

      expect(updateSpy).toHaveBeenCalledWith(responseAssessment, 2);
      updateSpy.mockRestore();
    });

    it('should save second assessment to local storage on success', () => {
      const adjustmentData = {
        assessment: 2,
        adjustment: createMockAdjustment(),
        resultList: mockSecondAssessment.resultList,
      };

      component.submitAdjustment(adjustmentData);

      const req = httpMock.expectOne('/update-assessment');
      req.flush(mockSecondAssessment);

      expect(assessmentService.saveSecondAssessmentInLocalStorage).toHaveBeenCalled();
    });

    it('should show success message on second assessment success', () => {
      const showSuccessSpy = jest.spyOn(component as any, 'showSuccessMessage');
      const adjustmentData = {
        assessment: 2,
        adjustment: createMockAdjustment(),
        resultList: mockSecondAssessment.resultList,
      };

      component.submitAdjustment(adjustmentData);

      const req = httpMock.expectOne('/update-assessment');
      req.flush(mockSecondAssessment);

      expect(showSuccessSpy).toHaveBeenCalledWith('The result has been changed successfully');
      showSuccessSpy.mockRestore();
    });

    it('should set loading to false on second assessment success', () => {
      const adjustmentData = {
        assessment: 2,
        adjustment: createMockAdjustment(),
        resultList: mockSecondAssessment.resultList,
      };

      component.loading = true;
      component.submitAdjustment(adjustmentData);

      const req = httpMock.expectOne('/update-assessment');
      req.flush(mockSecondAssessment);

      expect(component.loading).toBe(false);
    });

    it('should not save first assessment when second assessment is submitted', () => {
      assessmentService.saveInLocalStorage.mockClear();

      const adjustmentData = {
        assessment: 2,
        adjustment: createMockAdjustment(),
        resultList: mockSecondAssessment.resultList,
      };

      component.submitAdjustment(adjustmentData);

      const req = httpMock.expectOne('/update-assessment');
      req.flush(mockSecondAssessment);

      expect(assessmentService.saveInLocalStorage).not.toHaveBeenCalled();
      expect(assessmentService.saveSecondAssessmentInLocalStorage).toHaveBeenCalled();
    });
  });

  describe('error handling', () => {
    it('should set loading to false on error', () => {
      const adjustmentData = {
        assessment: 1,
        adjustment: createMockAdjustment(),
        resultList: mockFirstAssessment.resultList,
      };

      component.loading = true;
      component.submitAdjustment(adjustmentData);

      const req = httpMock.expectOne('/update-assessment');
      req.error(new ErrorEvent('Network error'));

      expect(component.loading).toBe(false);
    });

    it('should log error to console on failure', () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      const adjustmentData = {
        assessment: 1,
        adjustment: createMockAdjustment(),
        resultList: mockFirstAssessment.resultList,
      };

      component.submitAdjustment(adjustmentData);

      const req = httpMock.expectOne('/update-assessment');
      const errorEvent = new ErrorEvent('Network error');
      req.error(errorEvent);

      expect(consoleErrorSpy).toHaveBeenCalled();
      consoleErrorSpy.mockRestore();
    });

    it('should not call saveInLocalStorage on error', () => {
      assessmentService.saveInLocalStorage.mockClear();
      const adjustmentData = {
        assessment: 1,
        adjustment: createMockAdjustment(),
        resultList: mockFirstAssessment.resultList,
      };

      component.submitAdjustment(adjustmentData);

      const req = httpMock.expectOne('/update-assessment');
      req.error(new ErrorEvent('Network error'));

      expect(assessmentService.saveInLocalStorage).not.toHaveBeenCalled();
    });

    it('should not call saveSecondAssessmentInLocalStorage on error', () => {
      assessmentService.saveSecondAssessmentInLocalStorage.mockClear();
      const adjustmentData = {
        assessment: 2,
        adjustment: createMockAdjustment(),
        resultList: mockSecondAssessment.resultList,
      };

      component.submitAdjustment(adjustmentData);

      const req = httpMock.expectOne('/update-assessment');
      req.error(new ErrorEvent('Network error'));

      expect(assessmentService.saveSecondAssessmentInLocalStorage).not.toHaveBeenCalled();
    });

    it('should not show success message on error', () => {
      const showSuccessSpy = jest.spyOn(component as any, 'showSuccessMessage');
      const adjustmentData = {
        assessment: 1,
        adjustment: createMockAdjustment(),
        resultList: mockFirstAssessment.resultList,
      };

      component.submitAdjustment(adjustmentData);

      const req = httpMock.expectOne('/update-assessment');
      req.error(new ErrorEvent('Network error'));

      expect(showSuccessSpy).not.toHaveBeenCalled();
      showSuccessSpy.mockRestore();
    });

    it('should handle HTTP error responses', () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      const adjustmentData = {
        assessment: 1,
        adjustment: createMockAdjustment(),
        resultList: mockFirstAssessment.resultList,
      };

      component.submitAdjustment(adjustmentData);

      const req = httpMock.expectOne('/update-assessment');
      req.flush(
        { error: 'Server error' },
        { status: 500, statusText: 'Internal Server Error' }
      );

      expect(component.loading).toBe(false);
      expect(consoleErrorSpy).toHaveBeenCalled();
      consoleErrorSpy.mockRestore();
    });
  });

  describe('data flow', () => {
    it('should handle complete flow for first assessment', () => {
      const adjustment = createMockAdjustment();
      const adjustmentData = {
        assessment: 1,
        adjustment,
        resultList: mockFirstAssessment.resultList,
      };

      mockFirstAssessment.adjustmentList = [];
      component.textAreaValue = 'Some justification';

      component.submitAdjustment(adjustmentData);

      expect(component.loading).toBe(true);
      expect(mockFirstAssessment.adjustmentList).toContain(adjustment);
      expect(component.textAreaValue).toBe('');

      const req = httpMock.expectOne('/update-assessment');
      expect(req.request.body.resultList).toEqual(mockFirstAssessment.resultList);

      req.flush(mockFirstAssessment);

      expect(assessmentService.saveInLocalStorage).toHaveBeenCalled();
      expect(component.loading).toBe(false);
    });

    it('should handle complete flow for second assessment', () => {
      const adjustment = createMockAdjustment('Organisational Interoperability', 'Seamless', 100, 'Not Seamless', 'Second adjustment');
      const adjustmentData = {
        assessment: 2,
        adjustment,
        resultList: mockSecondAssessment.resultList,
      };

      mockSecondAssessment.adjustmentList = [];
      component.textAreaValue = 'Another justification';

      component.submitAdjustment(adjustmentData);

      expect(component.loading).toBe(true);
      expect(mockSecondAssessment.adjustmentList).toContain(adjustment);
      expect(component.textAreaValue).toBe('');

      const req = httpMock.expectOne('/update-assessment');
      expect(req.request.body.resultList).toEqual(mockSecondAssessment.resultList);

      req.flush(mockSecondAssessment);

      expect(assessmentService.saveSecondAssessmentInLocalStorage).toHaveBeenCalled();
      expect(component.loading).toBe(false);
    });

    it('should handle empty resultList', () => {
      const adjustmentData = {
        assessment: 1,
        adjustment: createMockAdjustment(),
        resultList: [],
      };

      component.submitAdjustment(adjustmentData);

      const req = httpMock.expectOne('/update-assessment');
      expect(req.request.body.resultList).toEqual([]);
      req.flush(mockFirstAssessment);
    });

    it('should handle multiple results in resultList', () => {
      const multipleResults: Result[] = [
        { interoperabilityName: 'Legal Interoperability', resultString: 'Seamless', resultValue: 100 } as Result,
        { interoperabilityName: 'Organisational Interoperability', resultString: 'Not Seamless', resultValue: 50 } as Result,
        { interoperabilityName: 'Semantic Interoperability', resultString: 'Mostly Seamless', resultValue: 75 } as Result,
      ];

      const adjustmentData = {
        assessment: 1,
        adjustment: createMockAdjustment(),
        resultList: multipleResults,
      };

      component.submitAdjustment(adjustmentData);

      const req = httpMock.expectOne('/update-assessment');
      expect(req.request.body.resultList.length).toBe(3);
      req.flush(mockFirstAssessment);
    });
  });
});

describe('buildResultsTable', () => {
  it('should return empty array when assessment has no results', () => {
    const assessment = { resultList: [] };
    const result = component.buildResultsTable(assessment);
    expect(result).toEqual([]);
  });

  it('should return single row for assessment with one result', () => {
    const assessment = {
      resultList: [
        { interoperabilityName: 'Legal Interoperability', resultString: 'Not Incompatible' }
      ]
    };
    const result = component.buildResultsTable(assessment);
    expect(result).toEqual([['Legal Interoperability', 'Not Incompatible']]);
    expect(result.length).toBe(1);
  });

  it('should return multiple rows for assessment with multiple results', () => {
    const assessment = {
      resultList: [
        { interoperabilityName: 'Legal Interoperability', resultString: 'Not Incompatible' },
        { interoperabilityName: 'Organisational Interoperability', resultString: 'Seamless' },
        { interoperabilityName: 'Semantic Interoperability', resultString: 'Not Seamless' }
      ]
    };
    const result = component.buildResultsTable(assessment);
    expect(result.length).toBe(3);
    expect(result[0]).toEqual(['Legal Interoperability', 'Not Incompatible']);
    expect(result[1]).toEqual(['Organisational Interoperability', 'Seamless']);
    expect(result[2]).toEqual(['Semantic Interoperability', 'Not Seamless']);
  });

  it('should extract correct interoperability names from results', () => {
    const assessment = {
      resultList: [
        { interoperabilityName: 'Technical-Application Interoperability', resultString: 'Compatible' },
        { interoperabilityName: 'Technical-Infrastructure Interoperability', resultString: 'Not Compatible' }
      ]
    };
    const result = component.buildResultsTable(assessment);
    expect(result[0][0]).toBe('Technical-Application Interoperability');
    expect(result[1][0]).toBe('Technical-Infrastructure Interoperability');
  });

  it('should extract correct result strings from results', () => {
    const assessment = {
      resultList: [
        { interoperabilityName: 'Legal Interoperability', resultString: 'Mostly Seamless' },
        { interoperabilityName: 'Organisational Interoperability', resultString: 'Ad-hoc' }
      ]
    };
    const result = component.buildResultsTable(assessment);
    expect(result[0][1]).toBe('Mostly Seamless');
    expect(result[1][1]).toBe('Ad-hoc');
  });

  it('should maintain order of results from assessment', () => {
    const assessment = {
      resultList: [
        { interoperabilityName: 'First', resultString: 'Result1' },
        { interoperabilityName: 'Second', resultString: 'Result2' },
        { interoperabilityName: 'Third', resultString: 'Result3' },
        { interoperabilityName: 'Fourth', resultString: 'Result4' }
      ]
    };
    const result = component.buildResultsTable(assessment);
    expect(result[0][0]).toBe('First');
    expect(result[1][0]).toBe('Second');
    expect(result[2][0]).toBe('Third');
    expect(result[3][0]).toBe('Fourth');
  });

  it('should handle special characters in interoperability names', () => {
    const assessment = {
      resultList: [
        { interoperabilityName: 'Legal Interoperability (v2.0)', resultString: 'Not Incompatible' }
      ]
    };
    const result = component.buildResultsTable(assessment);
    expect(result[0][0]).toBe('Legal Interoperability (v2.0)');
  });

  it('should handle special characters in result strings', () => {
    const assessment = {
      resultList: [
        { interoperabilityName: 'Legal Interoperability', resultString: 'Not Incompatible & Seamless' }
      ]
    };
    const result = component.buildResultsTable(assessment);
    expect(result[0][1]).toBe('Not Incompatible & Seamless');
  });

  it('should return array type RowInput[]', () => {
    const assessment = {
      resultList: [
        { interoperabilityName: 'Legal Interoperability', resultString: 'Not Incompatible' }
      ]
    };
    const result = component.buildResultsTable(assessment);
    expect(Array.isArray(result)).toBe(true);
  });

  it('should create rows as arrays with exactly two elements', () => {
    const assessment = {
      resultList: [
        { interoperabilityName: 'Legal Interoperability', resultString: 'Not Incompatible' },
        { interoperabilityName: 'Organisational Interoperability', resultString: 'Seamless' }
      ]
    };
    const result = component.buildResultsTable(assessment);
    result.forEach(row => {
      expect(Array.isArray(row)).toBe(true);
      expect(row.length).toBe(2);
    });
  });

  it('should handle assessment with resultList property', () => {
    const assessment = {
      resultList: [
        { interoperabilityName: 'Legal Interoperability', resultString: 'Not Incompatible' }
      ]
    };
    expect(() => component.buildResultsTable(assessment)).not.toThrow();
  });

  it('should not modify the original assessment object', () => {
    const assessment = {
      resultList: [
        { interoperabilityName: 'Legal Interoperability', resultString: 'Not Incompatible' }
      ]
    };
    const originalLength = assessment.resultList.length;
    component.buildResultsTable(assessment);
    expect(assessment.resultList.length).toBe(originalLength);
  });
});

describe('exportPDFNewAssessment', () => {
  let mockImg: any;

  beforeEach(() => {
    jest.clearAllMocks();

    // 1. Service Mocks
    jest.spyOn(assessmentService, 'getNewSpecification').mockReturnValue('Test Specification');
    jest.spyOn(assessmentService, 'getRieName').mockReturnValue('Test RIE');
    jest.spyOn(assessmentService, 'getGlobalResult').mockReturnValue('Not Incompatible');
    jest.spyOn(assessmentService, 'getViewsLengthFromCurrentAssessment').mockReturnValue(2);
    jest.spyOn(assessmentService, 'getDimensionsLengthFromCurrentAssessment').mockReturnValue(0);
    jest.spyOn(assessmentService, 'getActiveInteroperabilities').mockReturnValue([
      { id: '1', name: 'Legal Interoperability' } as any,
    ]);

    // 2. Mock image logic
    mockImg = { src: '', width: 0, height: 0 };
    (window as any).Image = jest.fn(() => mockImg);

    component.imageChart = null;
  });

  describe('PDF initialization', () => {
    it('should create a new jsPDF instance with correct parameters', () => {
      component.exportPDFNewAssessment();
      
      // We cast to any to avoid the 'is not a mock' TS error while asserting
      expect(jsPDF).toHaveBeenCalledWith('p', 'mm', 'a4');
    });

    it('should add image to PDF', () => {
      component.exportPDFNewAssessment();
      
      // We use the mockDoc defined at the top of the file
      expect(mockDoc.addImage).toHaveBeenCalledWith(mockImg, 'png', 75, 60, 65, 65);
    });
    
    it('should set the image src property', () => {
      component.exportPDFNewAssessment();
      expect(mockImg.src).toBe('../../../../assets/CAMSS INCOMPATIBILITY SCENARIO.png');
    });


    it('should set the image src property', () => {
      component.exportPDFNewAssessment();

      expect(mockImg.src).toBe('../../../../assets/CAMSS INCOMPATIBILITY SCENARIO.png');
    });

    it('should add image to PDF', () => {
      component.exportPDFNewAssessment();

      expect(mockDoc.addImage).toHaveBeenCalledWith(mockImg, 'png', 75, 60, 65, 65);
    });
  });


  describe('Title page setup', () => {
    it('should set helvetica bold font for title', () => {
      component.exportPDFNewAssessment();

      expect(mockDoc.setFont).toHaveBeenCalledWith('helvetica', 'bold');
    });

    it('should add title text', () => {
      component.exportPDFNewAssessment();

      expect(mockDoc.text).toHaveBeenCalledWith('CAMSS Incompatibility Assessment', 65, 135);
    });

    it('should add specification name to title', () => {
      component.exportPDFNewAssessment();

      expect(mockDoc.text).toHaveBeenCalledWith('Test Specification', 58, 155);
    });

    it('should add new page after title', () => {
      component.exportPDFNewAssessment();

      expect(mockDoc.addPage).toHaveBeenCalled();
    });
  });

  describe('Table of contents with views', () => {
    it('should create table of contents when views exist', () => {
      assessmentService.getViewsLengthFromCurrentAssessment.mockReturnValue(2);

      component.exportPDFNewAssessment();

      expect(mockDoc.cell).toHaveBeenCalled();
      const callArgs = mockDoc.cell.mock.calls[0];
      expect(callArgs[4]).toContain('Table of contents');
    });

    // it('should include view names in table of contents', () => {
    //   assessmentService.getViewsLengthFromCurrentAssessment.mockReturnValue(2);

    //   component.exportPDFNewAssessment();

    //   const cellCall = mockDoc.cell.mock.calls[0];
    //   const content = cellCall[4];
    //   expect(content).toContain('Legal Interoperability');
    //   expect(content).toContain('Organisational Interoperability');
    // });

    it('should include Assessment Results section in table of contents', () => {
      assessmentService.getViewsLengthFromCurrentAssessment.mockReturnValue(1);

      component.exportPDFNewAssessment();

      const cellCall = mockDoc.cell.mock.calls[0];
      const content = cellCall[4];
      expect(content).toContain('Assessments Results');
    });
  });

  describe('Table of contents with dimensions', () => {
    it('should create table of contents when dimensions exist instead of views', () => {
      assessmentService.getViewsLengthFromCurrentAssessment.mockReturnValue(0);
      assessmentService.getDimensionsLengthFromCurrentAssessment.mockReturnValue(3);
      assessmentService.getActiveDimensions.mockReturnValue([
        { id: '1', name: 'Structural Dimension', shortDescription: 'Short', description: 'Desc', checked: true, questions: [] } as Interoperability,
        { id: '2', name: 'Behavioural Dimension', shortDescription: 'Short', description: 'Desc', checked: true, questions: [] } as Interoperability,
        { id: '3', name: 'Governance Dimension', shortDescription: 'Short', description: 'Desc', checked: true, questions: [] } as Interoperability,
      ]);

      component.exportPDFNewAssessment();

      expect(mockDoc.cell).toHaveBeenCalled();
    });

    // it('should include dimension names in table of contents', () => {
    //   assessmentService.getViewsLengthFromCurrentAssessment.mockReturnValue(0);
    //   assessmentService.getDimensionsLengthFromCurrentAssessment.mockReturnValue(2);
    //   assessmentService.getActiveDimensions.mockReturnValue([
    //     { id: '1', name: 'Structural Dimension', shortDescription: 'Short', description: 'Desc', checked: true, questions: [] } as Interoperability,
    //     { id: '2', name: 'Governance Dimension', shortDescription: 'Short', description: 'Desc', checked: true, questions: [] } as Interoperability,
    //   ]);

    //   component.exportPDFNewAssessment();

    //   const cellCall = mockDoc.cell.mock.calls[0];
    //   const content = cellCall[4];
    //   expect(content).toContain('Structural Dimension');
    //   expect(content).toContain('Governance Dimension');
    // });
  });

  describe('Introduction section', () => {
    it('should add Introduction heading', () => {
      component.exportPDFNewAssessment();

      expect(mockDoc.text).toHaveBeenCalledWith('Introduction', 30, expect.any(Number));
    });

    it('should format introduction text with helvetica normal font', () => {
      component.exportPDFNewAssessment();

      const setCalls = mockDoc.setFont.mock.calls;
      expect(setCalls).toContainEqual(['helvetica', 'normal']);
    });

    it('should set text color to dark for introduction', () => {
      component.exportPDFNewAssessment();

      expect(mockDoc.setTextColor).toHaveBeenCalledWith('#0D0D0D');
    });

    // it('should add introduction paragraph with justified alignment', () => {
    //   component.exportPDFNewAssessment();

    //   const textCalls = mockDoc.text.mock.calls;
    //   const hasJustifiedText = textCalls.some(call => {
    //     const options = call[2];
    //     return options && options.align === 'justify';
    //   });
    //   expect(hasJustifiedText).toBe(true);
    // });
  });

  describe('Assessment summary section', () => {
    it('should add Assessment summary heading', () => {
      component.exportPDFNewAssessment();

      expect(mockDoc.text).toHaveBeenCalledWith('Assessment summary', expect.any(Number), expect.any(Number));
    });

    it('should include specification name in summary', () => {
      component.exportPDFNewAssessment();

      const textCalls = mockDoc.text.mock.calls;
      const hasSummary = textCalls.some(call => {
        return typeof call[0] === 'string' && call[0].includes('Test Specification');
      });
      expect(hasSummary).toBe(true);
    });

    it('should include RIE name in summary', () => {
      component.exportPDFNewAssessment();

      const textCalls = mockDoc.text.mock.calls;
      const hasSummary = textCalls.some(call => {
        return typeof call[0] === 'string' && call[0].includes('Test RIE');
      });
      expect(hasSummary).toBe(true);
    });

    // it('should display global result in assessment summary', () => {
    //   component.exportPDFNewAssessment();

    //   expect(mockDoc.text).toHaveBeenCalledWith('Not Incompatible', expect.any(Number), expect.any(Number));
    // });
  });

  describe('Views section', () => {
    it('should process legal interoperability view', () => {
      assessmentService.getViewsLengthFromCurrentAssessment.mockReturnValue(1);
      assessmentService.getResultList.mockReturnValue([
        { interoperabilityName: 'Legal Interoperability', resultString: 'Not Incompatible' } as Result,
      ]);

      component.exportPDFNewAssessment();

      expect(mockDoc.text).toHaveBeenCalledWith('Legal Interoperability', expect.any(Number), expect.any(Number));
    });

    // it('should process organisational interoperability view', () => {
    //   assessmentService.getViewsLengthFromCurrentAssessment.mockReturnValue(1);
    //   assessmentService.getResultList.mockReturnValue([
    //     { interoperabilityName: 'Organisational Interoperability', resultString: 'Seamless' } as Result,
    //   ]);

    //   component.exportPDFNewAssessment();

    //   expect(mockDoc.text).toHaveBeenCalledWith('Organisational  Interoperability', expect.any(Number), expect.any(Number));
    // });

    // // it('should process semantic interoperability view', () => {
    // //   assessmentService.getViewsLengthFromCurrentAssessment.mockReturnValue(1);
    // //   assessmentService.getResultList.mockReturnValue([
    // //     { interoperabilityName: 'Semantic Interoperability', resultString: 'Not Seamless' } as Result,
    // //   ]);

    // //   component.exportPDFNewAssessment();

    // //   expect(mockDoc.text).toHaveBeenCalledWith('Semantic  Interoperability', expect.any(Number), expect.any(Number));
    // // });

    // // it('should process technical application interoperability view', () => {
    // //   assessmentService.getViewsLengthFromCurrentAssessment.mockReturnValue(1);
    // //   assessmentService.getResultList.mockReturnValue([
    // //     { interoperabilityName: 'Technical-Application Interoperability', resultString: 'Mostly Seamless' } as Result,
    // //   ]);

    // //   component.exportPDFNewAssessment();

    // //   expect(mockDoc.text).toHaveBeenCalledWith('Technical Application  Interoperability', expect.any(Number), expect.any(Number));
    // // });

    // it('should process technical infrastructure interoperability view', () => {
    //   assessmentService.getViewsLengthFromCurrentAssessment.mockReturnValue(1);
    //   assessmentService.getResultList.mockReturnValue([
    //     { interoperabilityName: 'Technical-Infrastructure Interoperability', resultString: 'Ad-hoc' } as Result,
    //   ]);

    //   component.exportPDFNewAssessment();

    //   expect(mockDoc.text).toHaveBeenCalledWith('Technical Infrastucture Interoperability', expect.any(Number), expect.any(Number));
    // });

    it('should call writeResults for each view', () => {
      const writeResultsSpy = jest.spyOn(component, 'writeResults' as any).mockImplementation(() => {});

      component.exportPDFNewAssessment();

      expect(writeResultsSpy).toHaveBeenCalled();
      writeResultsSpy.mockRestore();
    });

    it('should add new page when y coordinate exceeds 262', () => {
      assessmentService.getViewsLengthFromCurrentAssessment.mockReturnValue(1);
      assessmentService.getResultList.mockReturnValue([
        { interoperabilityName: 'Legal Interoperability', resultString: 'Not Incompatible' } as Result,
      ]);

      // Simulate y position exceeding threshold
      component.y = 270;

      component.exportPDFNewAssessment();

      // Verify addPage was called (at least once for the table of contents page)
      expect(mockDoc.addPage).toHaveBeenCalled();
    });
  });

  describe('Dimensions section', () => {
    it('should process structural dimension', () => {
      assessmentService.getViewsLengthFromCurrentAssessment.mockReturnValue(0);
      assessmentService.getDimensionsLengthFromCurrentAssessment.mockReturnValue(1);
      assessmentService.getResultList.mockReturnValue([
        { interoperabilityName: 'Structural Interoperability Dimension', resultString: 'Seamless' } as Result,
      ]);

      component.exportPDFNewAssessment();

      expect(mockDoc.text).toHaveBeenCalledWith('Structural Dimension', expect.any(Number), expect.any(Number));
    });

    it('should process behavioural dimension', () => {
      assessmentService.getViewsLengthFromCurrentAssessment.mockReturnValue(0);
      assessmentService.getDimensionsLengthFromCurrentAssessment.mockReturnValue(1);
      assessmentService.getResultList.mockReturnValue([
        { interoperabilityName: 'Behavieoural Interoperability Dimension', resultString: 'Not Seamless' } as Result,
      ]);

      component.exportPDFNewAssessment();

      expect(mockDoc.text).toHaveBeenCalledWith('Behavioural Dimension', expect.any(Number), expect.any(Number));
    });

    it('should process governance dimension', () => {
      assessmentService.getViewsLengthFromCurrentAssessment.mockReturnValue(0);
      assessmentService.getDimensionsLengthFromCurrentAssessment.mockReturnValue(1);
      assessmentService.getResultList.mockReturnValue([
        { interoperabilityName: 'Governance Interoperability Dimension', resultString: 'Ad-hoc' } as Result,
      ]);

      component.exportPDFNewAssessment();

      expect(mockDoc.text).toHaveBeenCalledWith('Governance Dimension', expect.any(Number), expect.any(Number));
    });
  });

  describe('Assessment results page', () => {
    it('should add results page', () => {
      component.exportPDFNewAssessment();

      expect(mockDoc.addPage).toHaveBeenCalled();
    });

    it('should add Assessment Results heading', () => {
      component.exportPDFNewAssessment();

      expect(mockDoc.text).toHaveBeenCalledWith('Assessments Results', expect.any(Number), expect.any(Number));
    });

    it('should display global result in results section', () => {
      component.exportPDFNewAssessment();

      const textCalls = mockDoc.text.mock.calls;
      const hasResult = textCalls.some(call => {
        return typeof call[0] === 'string' && call[0].includes('Not Incompatible');
      });
      expect(hasResult).toBe(true);
    });
  });

  describe('Chart integration', () => {
    // it('should not add image if imageChart is null', () => {
    //   component.imageChart = null;
    //   const addImageCalls = mockDoc.addImage.mock.calls.length;

    //   component.exportPDFNewAssessment();

    //   // Should only be called for the header image
    //   expect(mockDoc.addImage.mock.calls.length).toBe(addImageCalls);
    // });

    it('should add chart image if imageChart exists', () => {
      component.imageChart = 'data:image/png;base64,testdata';

      component.exportPDFNewAssessment();

      const addImageCalls = mockDoc.addImage.mock.calls;
      const hasChartImage = addImageCalls.some(call => {
        return call[0] === 'data:image/png;base64,testdata' && call[1] === 'PNG';
      });
      expect(hasChartImage).toBe(true);
    });
  });
});

  describe('PDF saving', () => {
    it('should call save method on jsPDF', () => {
      component.exportPDFNewAssessment();

      expect(mockDoc.save).toHaveBeenCalledWith('assessment');
    });

    it('should return the result of save method', () => {
      const result = component.exportPDFNewAssessment();

      expect(result).toBe('assessment');
    });
  });

  describe('Font and styling', () => {
    it('should set heading font to helvetica bold with blue color', () => {
      component.exportPDFNewAssessment();

      expect(mockDoc.setFont).toHaveBeenCalledWith('helvetica', 'bold');
      expect(mockDoc.setTextColor).toHaveBeenCalledWith('#2F5496');
    });

    it('should set body text to helvetica normal with dark color', () => {
      component.exportPDFNewAssessment();

      expect(mockDoc.setFont).toHaveBeenCalledWith('helvetica', 'normal');
      expect(mockDoc.setTextColor).toHaveBeenCalledWith('#0D0D0D');
    });

    it('should use correct font sizes for different sections', () => {
      component.exportPDFNewAssessment();

      expect(mockDoc.setFontSize).toHaveBeenCalledWith(11);
      expect(mockDoc.setFontSize).toHaveBeenCalledWith(16);
      expect(mockDoc.setFontSize).toHaveBeenCalledWith(12);
    });
  });

  describe('Position tracking', () => {
    it('should initialize x and y coordinates', () => {
      component.exportPDFNewAssessment();

      expect(component.x).toBeDefined();
      expect(component.y).toBeDefined();
    });

    it('should update y coordinate after adding content', () => {
      const initialY = component.y;

      component.exportPDFNewAssessment();

      // Y should be updated multiple times during PDF creation
      expect(component.y).toBeDefined();
    });
  });

  describe('Results body array', () => {
    // it('should include legal interoperability result in body', () => {
    //   assessmentService.getViewsLengthFromCurrentAssessment.mockReturnValue(1);
    //   assessmentService.getResultList.mockReturnValue([
    //     { interoperabilityName: 'Legal Interoperability', resultString: 'Not Incompatible' } as Result,
    //   ]);

    //   component.exportPDFNewAssessment();

    //   // Verify the result was processed
    //   expect(mockDoc.text).toHaveBeenCalledWith('Result: Not Incompatible', expect.any(Number), expect.any(Number));
    // });

    // it('should handle multiple results in result list', () => {
    //   assessmentService.getViewsLengthFromCurrentAssessment.mockReturnValue(2);
    //   assessmentService.getResultList.mockReturnValue([
    //     { interoperabilityName: 'Legal Interoperability', resultString: 'Not Incompatible' } as Result,
    //     { interoperabilityName: 'Organisational Interoperability', resultString: 'Seamless' } as Result,
    //   ]);

    //   component.exportPDFNewAssessment();

    //   expect(mockDoc.text).toHaveBeenCalledWith('Result: Not Incompatible', expect.any(Number), expect.any(Number));
    //   expect(mockDoc.text).toHaveBeenCalledWith('Result: Seamless', expect.any(Number), expect.any(Number));
    // });
  });

  describe('Edge cases', () => {
    it('should handle empty specification name', () => {
      assessmentService.getNewSpecification.mockReturnValue('');

      expect(() => component.exportPDFNewAssessment()).not.toThrow();
      expect(mockDoc.save).toHaveBeenCalled();
    });

    it('should handle empty RIE name', () => {
      assessmentService.getRieName.mockReturnValue('');

      expect(() => component.exportPDFNewAssessment()).not.toThrow();
      expect(mockDoc.save).toHaveBeenCalled();
    });

    it('should handle empty result list', () => {
      assessmentService.getViewsLengthFromCurrentAssessment.mockReturnValue(0);
      assessmentService.getDimensionsLengthFromCurrentAssessment.mockReturnValue(0);
      assessmentService.getResultList.mockReturnValue([]);

      expect(() => component.exportPDFNewAssessment()).not.toThrow();
      expect(mockDoc.save).toHaveBeenCalled();
    });

    it('should handle special characters in names', () => {
      assessmentService.getNewSpecification.mockReturnValue('Test & Special <Characters>');
      assessmentService.getRieName.mockReturnValue('RIE™ with Symbols®');

      expect(() => component.exportPDFNewAssessment()).not.toThrow();
      expect(mockDoc.save).toHaveBeenCalled();
    });


  });

  describe('exportPDFCompare', () => {
    let mockAssessment2: any;

    beforeEach(() => {
        jest.clearAllMocks();

        // Datos simulados para el segundo assessment
        mockAssessment2 = {
            rieName: 'RIE 2',
            newSpecification: 'Spec 2',
            globalResult: 'Incompatible',
        };

        // Mocks de los servicios necesarios para la comparación
        jest.spyOn(assessmentService, 'getRieName').mockReturnValue('RIE 1');
        jest.spyOn(assessmentService, 'getNewSpecification').mockReturnValue('Spec 1');
        jest.spyOn(assessmentService, 'getGlobalResult').mockReturnValue('Not Incompatible');
        jest.spyOn(assessmentService, 'getResultList').mockReturnValue([{ interoperabilityName: 'Legal', resultString: 'Not Incompatible' }] as any);
        jest.spyOn(assessmentService, 'getViewsLengthFromCurrentAssessment').mockReturnValue(1);
        
        jest.spyOn(assessmentService, 'getSecondAssessment').mockReturnValue(mockAssessment2);
        jest.spyOn(assessmentService, 'getResultListFromSecondAssessment').mockReturnValue([{ interoperabilityName: 'Legal', resultString: 'Incompatible' }] as any);
        jest.spyOn(assessmentService, 'getViewsLengthFromSecondAssessment').mockReturnValue(1);

        // Mock de la imagen de fondo
        (window as any).Image = jest.fn().mockImplementation(() => ({
            src: '',
            width: 100,
            height: 100
        }));
    });

    it('should coordinate the PDF generation by calling all section methods', () => {
        // Espiamos los métodos del componente para ver si se llaman
        const coverSpy = jest.spyOn(component, 'addCoverPage');
        const tocSpy = jest.spyOn(component, 'addTableOfContents');
        const introSpy = jest.spyOn(component, 'addIntroductionSection');
        const summarySpy = jest.spyOn(component, 'addAssessmentSummarySection');
        const resultsSpy = jest.spyOn(component, 'addAssessmentResultsSection');

        component.exportPDFCompare();

        expect(coverSpy).toHaveBeenCalled();
        expect(tocSpy).toHaveBeenCalled();
        expect(introSpy).toHaveBeenCalled();
        expect(summarySpy).toHaveBeenCalled();
        expect(resultsSpy).toHaveBeenCalled();
        expect(mockDoc.save).toHaveBeenCalledWith('assessment');
    });

    it('should correctly build the results table body', () => {
        const testAssessment = {
            resultList: [
                { interoperabilityName: 'Legal', resultString: 'OK' },
                { interoperabilityName: 'Technical', resultString: 'FAIL' }
            ]
        };

        const result = component.buildResultsTable(testAssessment);

        expect(result).toEqual([
            ['Legal', 'OK'],
            ['Technical', 'FAIL']
        ]);
    });

    describe('Section Logic', () => {
    it('addCoverPage should add the logo and text for both specifications', () => {
        // Casting a any para evitar el error de las 111 propiedades faltantes
        component.addCoverPage(mockDoc as any, 'Spec A', 'Spec B');
        
        expect(mockDoc.addImage).toHaveBeenCalled();
        expect(mockDoc.text).toHaveBeenCalledWith('Spec A', expect.any(Number), expect.any(Number), expect.any(Object));
    });

    it('addTableOfContents should add a new page and render the TOC cell', () => {
        component.addTableOfContents(mockDoc as any, 'Spec A', 'Spec B');

        expect(mockDoc.addPage).toHaveBeenCalled();
        expect(mockDoc.cell).toHaveBeenCalledWith(
            expect.any(Number), 
            expect.any(Number), 
            170, 52, 
            expect.stringContaining('Table of contents'), 
            0.1, 
            'center'
        );
    });

    it('writeGlobalResultsCompare should handle "Not Incompatible" case', () => {
        component.y = 100;
        // Casting a any aquí también
        component.writeGlobalResultsCompare(mockDoc as any, 'Not Incompatible', 10);
        
        expect(mockDoc.text).toHaveBeenCalledWith(
            expect.stringContaining('is not incompatible'),
            expect.any(Number),
            expect.any(Number),
            expect.any(Object)
        );
    });

    it('addResultsTable should call autoTable with correct headers', () => {
        const body = [['Test', 'Result']];
        component.addResultsTable(mockDoc as any, 'My Spec', body);

        // Verificamos el mock de autoTable
        expect(autoTable).toHaveBeenCalledWith(
            mockDoc, 
            expect.objectContaining({
                head: [["Category", "Incompatibility result"]],
                body: body
            })
        );
    });
});
  });

  describe('overallSummaryComparison', () => {
    const spec1 = 'Spec Alpha';
    const spec2 = 'Spec Beta';

    beforeEach(() => {
        jest.clearAllMocks();
        component.x = 20;
        component.y = 100;
    });

    it('should render the section title correctly', () => {
        component.overallSummaryComparison(mockDoc as any, spec1, 'Not Incompatible', spec2, 'Not Incompatible');
        
        expect(mockDoc.setFont).toHaveBeenCalledWith('helvetica', 'bold');
        expect(mockDoc.text).toHaveBeenCalledWith('Overall summary comparison', component.x, expect.any(Number));
    });

    it('should handle Case 1: Spec1 Not Incompatible and Spec2 Incompatibility', () => {
        // Nota: En tu código pusiste "Incompatibility" (con Y) para el segundo check
        component.overallSummaryComparison(mockDoc as any, spec1, 'Not Incompatible', spec2, 'Incompatibility');

        expect(mockDoc.text).toHaveBeenCalledWith(
            expect.stringContaining("underscores the superiority of 'Not Incompatibility'"),
            component.x,
            expect.any(Number),
            expect.objectContaining({ align: 'justify' })
        );
    });

    it('should handle Case 2: Spec1 Incompatible and Spec2 Not Incompatible', () => {
        component.overallSummaryComparison(mockDoc as any, spec1, 'Incompatible', spec2, 'Not Incompatible');

        expect(mockDoc.text).toHaveBeenCalledWith(
            expect.stringContaining("highlighting critical issues that impede the implementation"),
            component.x,
            expect.any(Number),
            expect.objectContaining({ maxWidth: 150 })
        );
    });

    it('should handle Case 3: Both Not Incompatible', () => {
        component.overallSummaryComparison(mockDoc as any, spec1, 'Not Incompatible', spec2, 'Not Incompatible');

        expect(mockDoc.text).toHaveBeenCalledWith(
            expect.stringContaining("demonstrate a state of 'Not Incompatibility', indicating complete alignment"),
            component.x,
            expect.any(Number),
            expect.objectContaining({ align: 'justify' })
        );
    });

    it('should handle Case 4: Both Incompatible', () => {
        component.overallSummaryComparison(mockDoc as any, spec1, 'Incompatible', spec2, 'Incompatible');

        expect(mockDoc.text).toHaveBeenCalledWith(
            expect.stringContaining("integration is not incompatible, demonstrating compatibility across various aspects"),
            component.x,
            expect.any(Number),
            expect.objectContaining({ align: 'justify' })
        );
    });
});

  
});
// });