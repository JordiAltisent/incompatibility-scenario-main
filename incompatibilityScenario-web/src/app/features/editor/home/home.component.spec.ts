import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { HomeComponent } from './home.component';
import { AssessmentService } from 'src/app/features/assessment.service';
import { BrowserDynamicTestingModule, platformBrowserDynamicTesting } from '@angular/platform-browser-dynamic/testing';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let assessmentService: jest.Mocked<AssessmentService>;
  let router: jest.Mocked<Router>;

  beforeAll(() => {
        TestBed.initTestEnvironment(
            BrowserDynamicTestingModule,
            platformBrowserDynamicTesting()
        );
    });


  beforeEach(async () => {
    const assessmentServiceMock = {
      reset: jest.fn(),
      removeFromLocalStorage: jest.fn(),
      resetSecondAssessment: jest.fn(),
      removeSecondAssessmentFromLocalStorage: jest.fn()
    };
    
    const routerMock = {
      navigate: jest.fn()
    };

    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        { provide: AssessmentService, useValue: assessmentServiceMock },
        { provide: Router, useValue: routerMock }
      ]
    }).compileComponents();

    assessmentService = TestBed.inject(AssessmentService) as jest.Mocked<AssessmentService>;
    router = TestBed.inject(Router) as jest.Mocked<Router>;
    
    component = TestBed.createComponent(HomeComponent).componentInstance;
  });

  describe('constructor', () => {
    it('should call assessmentService.reset() on instantiation', () => {
      expect(assessmentService.reset).toHaveBeenCalledTimes(1);
    });
  });

  describe('ngOnInit', () => {
    it('should call removeFromLocalStorage on init', () => {
      component.ngOnInit();
      expect(assessmentService.removeFromLocalStorage).toHaveBeenCalled();
    });

    it('should call resetSecondAssessment on init', () => {
      component.ngOnInit();
      expect(assessmentService.resetSecondAssessment).toHaveBeenCalled();
    });

    it('should call reset on init', () => {
      assessmentService.reset.mockClear();
      
      component.ngOnInit();
      expect(assessmentService.reset).toHaveBeenCalled();
    });

    it('should call removeSecondAssessmentFromLocalStorage on init', () => {
      component.ngOnInit();
      expect(assessmentService.removeSecondAssessmentFromLocalStorage).toHaveBeenCalled();
    });

    it('should call all service methods in correct order', () => {
      assessmentService.reset.mockClear();
      assessmentService.removeFromLocalStorage.mockClear();
      assessmentService.resetSecondAssessment.mockClear();
      assessmentService.removeSecondAssessmentFromLocalStorage.mockClear();
      
      component.ngOnInit();
      
      const removeFromStorageOrder = assessmentService.removeFromLocalStorage.mock.invocationCallOrder[0];
      const resetSecondOrder = assessmentService.resetSecondAssessment.mock.invocationCallOrder[0];
      const resetOrder = assessmentService.reset.mock.invocationCallOrder[0];
      const removeSecondOrder = assessmentService.removeSecondAssessmentFromLocalStorage.mock.invocationCallOrder[0];
      
      expect(removeFromStorageOrder).toBeLessThan(resetSecondOrder);
      expect(resetSecondOrder).toBeLessThan(resetOrder);
      expect(resetOrder).toBeLessThan(removeSecondOrder);
    });
  });

  describe('onStartAssessment', () => {
    it('should navigate to editor/information', () => {
      component.onStartAssessment();
      expect(router.navigate).toHaveBeenCalledWith(['editor/information']);
    });
  });

  describe('onCompare', () => {
    it('should navigate to editor/compare', () => {
      component.onCompare();
      expect(router.navigate).toHaveBeenCalledWith(['editor/compare']);
    });
  });
});