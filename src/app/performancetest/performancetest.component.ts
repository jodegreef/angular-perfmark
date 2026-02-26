import { Component, OnInit, NgZone, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-performancetest',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './performancetest.component.html',
  styleUrls: ['./performancetest.component.css']
})
export class PerformancetestComponent implements OnInit {
  initialMeasurement: PerformanceMark | null = null;
  finalMeasurement: PerformanceMeasure | null = null;
  isLoading = false;
  testCompleted = false;

  constructor(private ngZone: NgZone, private cdr: ChangeDetectorRef) {}

  ngOnInit() {}

  startPerformanceTest() {
    this.isLoading = true;
    this.testCompleted = false;
    this.initialMeasurement = null;
    this.finalMeasurement = null;

    // Mark the start of the test
    performance.mark('test-start');

    // Store the initial mark
    const marks = performance.getEntriesByName('test-start');
    if (marks.length > 0) {
      this.initialMeasurement = marks[0] as PerformanceMark;
    }

    // Simulate a 5-second API call
    this.simulateApiCall().then(() => {
      // Mark the end of the test
      performance.mark('test-end');

      // Measure the performance between the two marks
      performance.measure('test-duration', 'test-start', 'test-end');

      // Get the measurements
      const measurements = performance.getEntriesByName('test-duration');
      if (measurements.length > 0) {
        this.finalMeasurement = measurements[0] as PerformanceMeasure;
      }

      this.isLoading = false;
      this.testCompleted = true;
      this.cdr.detectChanges();
    });
  }

  private simulateApiCall(): Promise<void> {
    return new Promise(resolve => {
      setTimeout(() => {
        resolve();
      }, 5000); // 5-second delay
    });
  }
}
